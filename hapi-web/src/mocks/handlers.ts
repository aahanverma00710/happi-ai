import { delay, http, HttpResponse } from 'msw'
import type { AuthResponse, ChatRequest, ChatResponse, Credentials, Profile, Schedule, Task } from '../api/types'
import { computeRings } from '../utils/schedule'
import { fromMinutes, minutesOfDay, toISODate, toMinutes } from '../utils/time'

export const CHAT_DELAY_MS = 600
export const MOCK_TOKEN = 'mock-token'
export const MOCK_PASSWORD = 'password'
export const STREAK_DAYS = 5
const QUICK_REPLIES = ['Looks good', 'Make it lighter']
const DEFAULT_SLEEP = '23:00'

interface MockState {
  profile: Profile | null
  tasks: Task[]
  /** Emails passed to /api/auth/signup, for assertions. */
  signups: string[]
  now: () => Date
  nextId: number
}

export interface MockOptions {
  /** Start already onboarded with this profile (default: not onboarded -> 404). */
  profile?: Profile | null
  tasks?: Task[]
  /** Pin the mock server's clock (used when placing new tasks). */
  now?: () => Date
}

export function seedTasks(): Task[] {
  return [
    { id: 't1', title: 'Zone-2 walk', start: '07:00', end: '07:30', category: 'health', wellbeingType: 'physical', status: 'done' },
    { id: 't2', title: 'Work', start: '09:00', end: '17:00', category: null, wellbeingType: null, status: 'locked' },
    { id: 't3', title: 'Breathing break', start: '13:00', end: '13:05', category: 'health', wellbeingType: 'emotional', status: 'pending' },
    { id: 't4', title: 'Calculus on Khan Academy', start: '18:00', end: '18:20', category: 'intelligence', wellbeingType: 'intellectual', status: 'pending' },
    { id: 't5', title: 'Call a friend', start: '19:30', end: '20:00', category: 'connection', wellbeingType: 'relational', status: 'pending' },
    { id: 't6', title: 'Journal: why engineering?', start: '20:30', end: '20:45', category: 'purpose', wellbeingType: 'eudaimonic', status: 'pending' },
    { id: 't7', title: 'Budget check-in', start: '21:00', end: '21:15', category: 'lifestyle', wellbeingType: 'economic', status: 'pending' },
    { id: 't8', title: 'Wind-down, no screens', start: '22:30', end: '23:00', category: 'lifestyle', wellbeingType: 'digital', status: 'pending' },
  ]
}

function createState(options: MockOptions = {}): MockState {
  return {
    profile: options.profile ?? null,
    tasks: (options.tasks ?? seedTasks()).map((t) => ({ ...t })),
    signups: [],
    now: options.now ?? (() => new Date()),
    nextId: 100,
  }
}

let state: MockState = createState()

/** Restore the in-memory backend to its seed. Called between tests. */
export function resetMockState(options: MockOptions = {}): void {
  state = createState(options)
}

/** Snapshot of the in-memory backend, for assertions. */
export function getMockState() {
  return {
    profile: state.profile ? { ...state.profile, goals: [...state.profile.goals] } : null,
    tasks: state.tasks.map((t) => ({ ...t })),
    signups: [...state.signups],
  }
}

function buildSchedule(date?: string | null): Schedule {
  return {
    date: date || toISODate(state.now()),
    tasks: state.tasks.map((t) => ({ ...t })),
    rings: computeRings(state.tasks),
    streakDays: STREAK_DAYS,
  }
}

function authResponse(email: string): AuthResponse {
  const local = email.split('@')[0] || 'friend'
  return { token: MOCK_TOKEN, user: { id: 'u1', email, name: local.charAt(0).toUpperCase() + local.slice(1) } }
}

const unauthorized = () => HttpResponse.json({ error: 'unauthorized' }, { status: 401 })
const isAuthed = (request: Request) => request.headers.get('Authorization') === `Bearer ${MOCK_TOKEN}`

/** Next free 30-minute-aligned start after now that fits `duration` before sleep, else null. */
function findFreeSlot(duration: number): number | null {
  let limit = toMinutes(state.profile?.sleepTime ?? DEFAULT_SLEEP)
  if (limit <= toMinutes(state.profile?.wakeTime ?? '07:00')) limit = 1440
  const busy = state.tasks
    .filter((t) => t.status !== 'skipped')
    .map((t) => ({ start: toMinutes(t.start), end: toMinutes(t.end) }))
  for (let start = Math.ceil(minutesOfDay(state.now()) / 30) * 30; start + duration <= limit; start += 30) {
    const end = start + duration
    if (!busy.some((b) => b.start < end && start < b.end)) return start
  }
  return null
}

const CANNED: { match: RegExp; reply: string }[] = [
  { match: /re-?plan/i, reply: "I've looked over the rest of your day — it's balanced, with room to breathe. Want me to keep it as is?" },
  { match: /lighter|less|tired|exhausted/i, reply: "Of course — let's keep today gentle. Focus on one or two things that feel good; the rest can wait." },
  { match: /looks good|great|thanks|thank you/i, reply: "Lovely. I'll be here if anything shifts — small steps count." },
  { match: /sleep|rest/i, reply: "Rest is a gift to tomorrow-you. Your wind-down at 22:30 keeps screens away so you can settle." },
  { match: /stress|anxious|overwhelm|worried/i, reply: 'Thanks for telling me. Let’s go gently — your breathing break is a good moment to reset.' },
  { match: /learn|code|study|calculus/i, reply: 'Curiosity looks good on you! Twenty focused minutes is plenty for today.' },
  { match: /friend|social|lonely|call/i, reply: "Connection matters. Even a short call counts — you've got one lined up this evening." },
  { match: /money|save|budget|spend/i, reply: 'Small habits grow into security. Your budget check-in tonight is just ten calm minutes.' },
]
const DEFAULT_REPLY = "I'm here with you. Here's how your day looks — tell me if you'd like to change anything."

function chatReply(message: string): ChatResponse {
  if (/goal/i.test(message)) {
    const duration = 15
    const start = findFreeSlot(duration) ?? toMinutes('21:30')
    state.tasks.push({
      id: `t${state.nextId++}`,
      title: 'First step toward your new goal',
      start: fromMinutes(start),
      end: fromMinutes(start + duration),
      category: 'purpose',
      wellbeingType: 'eudaimonic',
      status: 'pending',
    })
    return {
      reply: "That's a wonderful goal! I've added a small first step to your day — little steps add up.",
      quickReplies: [...QUICK_REPLIES],
      scheduleChanged: true,
    }
  }
  const reply = CANNED.find((c) => c.match.test(message))?.reply ?? DEFAULT_REPLY
  return { reply, quickReplies: [...QUICK_REPLIES], scheduleChanged: false }
}

function updateTask(id: unknown, update: (task: Task) => void) {
  const task = state.tasks.find((t) => t.id === id)
  if (!task) return HttpResponse.json({ error: 'task_not_found' }, { status: 404 })
  if (task.status !== 'locked') update(task)
  return HttpResponse.json(buildSchedule())
}

export const handlers = [
  http.post('*/api/auth/login', async ({ request }) => {
    const { email, password } = (await request.json()) as Credentials
    if (!email || password !== MOCK_PASSWORD) return unauthorized()
    return HttpResponse.json(authResponse(email))
  }),

  http.post('*/api/auth/signup', async ({ request }) => {
    const { email } = (await request.json()) as Credentials
    state.signups.push(email)
    return HttpResponse.json(authResponse(email))
  }),

  http.get('*/api/profile', ({ request }) => {
    if (!isAuthed(request)) return unauthorized()
    if (!state.profile) return HttpResponse.json({ error: 'not_onboarded' }, { status: 404 })
    return HttpResponse.json(state.profile)
  }),

  http.put('*/api/profile', async ({ request }) => {
    if (!isAuthed(request)) return unauthorized()
    const profile = (await request.json()) as Profile
    state.profile = profile
    // Keep the fixed work block in step with the user's hours.
    state.tasks = state.tasks.map((t) =>
      t.status === 'locked' && t.title === 'Work' ? { ...t, start: profile.workStart, end: profile.workEnd } : t,
    )
    return HttpResponse.json(profile)
  }),

  http.post('*/api/chat', async ({ request }) => {
    if (!isAuthed(request)) return unauthorized()
    const { message } = (await request.json()) as ChatRequest
    await delay(CHAT_DELAY_MS)
    return HttpResponse.json(chatReply(message ?? ''))
  }),

  http.get('*/api/schedule', ({ request }) => {
    if (!isAuthed(request)) return unauthorized()
    return HttpResponse.json(buildSchedule(new URL(request.url).searchParams.get('date')))
  }),

  http.post('*/api/tasks/:id/complete', ({ request, params }) => {
    if (!isAuthed(request)) return unauthorized()
    return updateTask(params.id, (t) => (t.status = 'done'))
  }),

  http.post('*/api/tasks/:id/skip', ({ request, params }) => {
    if (!isAuthed(request)) return unauthorized()
    return updateTask(params.id, (t) => (t.status = 'skipped'))
  }),

  http.post('*/api/tasks/:id/undo', ({ request, params }) => {
    if (!isAuthed(request)) return unauthorized()
    return updateTask(params.id, (t) => (t.status = 'pending'))
  }),
]
