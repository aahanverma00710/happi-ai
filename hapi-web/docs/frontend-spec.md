# HAPI frontend spec

Specification for the HAPI web frontend in hapi-web/. Stack: React + TypeScript + Vite, Tailwind CSS (Vite plugin), TanStack Query, React Router, MSW (worker in public/), Vitest + jsdom + Testing Library.

## Design system (src/theme/tokens.ts + Tailwind @theme in index.css)

- Font: Manrope (Google Fonts link in index.html, weights 300-800). Headings lowercase, tight letter-spacing; hero headlines mix weight 300 and 800 ("welcome back to" light / "happiness ai" bold).
- Colors: ink #2C2E3C, body #6B6C78, muted #4A4B58, page bg #F7F8F9, card #FFFFFF, border #ECEDF0, input border #DCDDE2, subtle fill #F4F5F7, coral accent #FD6F63, coral text #B23B30, blush #FDEDEA.
- Logo: 28px circle with radial-gradient(circle at 35% 30%, #FFC36B, #FD6F63 70%) + "hapi" wordmark weight 800.
- Buttons: primary = ink background, white text, fully rounded pill; main CTA has a white 40px circle with an arrow on the right. Secondary = white pill with #DCDDE2 border. All touch targets >= 44px.
- Cards: white, 1px #ECEDF0 border, radius 20px. Login card: radius 28px, shadow 0 24px 60px rgba(44,46,60,0.10).
- Login + onboarding background: radial-gradient(700px 520px at 0% 0%, #FFD6CC, transparent 70%), radial-gradient(620px 520px at 100% 100%, #FFE2BF, transparent 70%), #FFFFFF.
- Category colors (src/theme/categories.ts, typed map category -> { color, ink, tint, label, wellbeingTypes[] }):
  - health #4CD137 / ink #23711A / tint #EAF8E6: physical, emotional, cognitive
  - lifestyle #FF8C1A / #A85300 / #FFF1E3: environmental, digital, economic, material, hedonic
  - connection #6B3FA0 / #6B3FA0 / #F1EBF8: relational, social
  - intelligence #4A7DFF / #2F5BD9 / #EAF0FF: intellectual, identity
  - purpose #3EC1F3 / #0B6F94 / #E6F7FD: eudaimonic
  - Use color for rings and dots only; tag text uses ink on tint.

## API (src/api/types.ts, src/api/client.ts, base URL from VITE_API_URL, bearer token from localStorage "hapi_token")

- POST /api/auth/login body { email, password } -> { token, user: { id, email, name } } | 401
- POST /api/auth/signup body { email, password } -> same
- GET  /api/profile -> Profile | 404 if not onboarded
- PUT  /api/profile body Profile -> Profile
  - Profile { name, wakeTime "HH:mm", sleepTime "HH:mm", workStart "HH:mm", workEnd "HH:mm", goals: string[] }
- POST /api/chat body { message } -> { reply: string, quickReplies: string[], scheduleChanged: boolean }
- GET  /api/schedule?date=YYYY-MM-DD -> Schedule { date, tasks: Task[], rings: Record<Category, number 0..1>, streakDays: number }
  - Task { id, title, start "HH:mm", end "HH:mm", category: Category|null, wellbeingType: string|null, status: "pending"|"done"|"skipped"|"locked" }
- POST /api/tasks/:id/complete -> Schedule
- POST /api/tasks/:id/skip -> Schedule
- Any 401 clears the token and redirects to /login. If chat returns scheduleChanged=true, invalidate the schedule query.

## Mocks (src/mocks/handlers.ts, browser.ts, server.ts; start the browser worker in main.tsx only when VITE_USE_MOCKS=true; .env.development sets VITE_USE_MOCKS=true)

- In-memory state with exported resetMockState() for tests.
- auth: any email + password "password" logs in (token "mock-token"); anything else -> 401. signup always succeeds.
- profile: 404 until first PUT.
- Seed schedule: 07:00-07:30 Zone-2 walk (health/physical, done), 09:00-17:00 Work (locked), 13:00-13:05 Breathing break (health/emotional), 18:00-18:20 Calculus on Khan Academy (intelligence/intellectual), 19:30-20:00 Call a friend (connection/relational), 20:30-20:45 Journal: why engineering? (purpose/eudaimonic), 21:00-21:15 Budget check-in (lifestyle/economic), 22:30-23:00 Wind-down, no screens (lifestyle/digital).
- complete/skip update status; rings = done/total per category (0 if none); streakDays 5.
- chat: 600ms delay, keyword-based canned replies with quickReplies ["Looks good","Make it lighter"]; if the message contains "goal", add one task and return scheduleChanged=true.

## Routes (unauthenticated -> /login; authenticated + profile 404 -> /onboarding; else /)

### 1. /login

- Header: logo (left), "create an account" link (right).
- Two columns (wrap on mobile): left = h1 "welcome back to" (300) / "happiness ai" (800) at 72px desktop, 44px mobile; subline "Your companion hapi has your day ready: small steps toward the goals that matter to you."; five category chips (white pill, colored dot, lowercase label).
- Right = card: "sign in" title, "Good to see you again.", Email + Password inputs with labels (bg #F7F8F9, radius 14px), "forgot password?" link in coral text, primary CTA pill "sign in" with arrow circle, "or" divider, secondary pills "Continue with Google" / "Continue with Apple" (text only, disabled with title "Coming soon"), footer "New to hapi? Create an account" (toggles the card to signup mode: title "create your account", CTA "get started").
- Inline error under the form on 401: "That email and password don't match. Try again?"

### 2. /onboarding

- Glow background, logo centered on top, card max 540px, radius 24px. Progress bar of 3 segments (coral filled), "step N of 3" in coral text, h1 32px weight 700.
- (1) "let's get to know your day": name, wake time, sleep time. (2) "what does work look like?": work start/end. (3) "what's one goal you want to grow toward?": input + chips "Sleep better", "Learn to code", "Save money", "Be more social" (selected chip: blush bg + coral border).
- Back (text button) / Next (primary pill); last step CTA "Build my day" -> PUT profile -> /.
- Footer note: "You can change any of this later. Your data stays private and is never sold."

### 3. / main (page bg #F7F8F9)

- Header (white, bottom border): logo left; 5 SVG progress rings (48px, stroke 5, track #EEEFF2, percent inside, label beside) center; date ("wed, 9 dec"), streak pill (blush bg, coral text, "5-day streak"), avatar right.
- Desktop >=1024px: chat card (flex 999 1 560px, height 760px) + "your day" card (flex 1 1 460px).
- Chat: header "talk to hapi" + "your wellbeing companion". HAPI bubbles left on #F4F5F7 with 28px gradient-dot avatar, radius 18/18/18/6; user bubbles right on #EAF0FF, radius 18/18/6/18. Quick-reply chips (secondary pills) under the last HAPI message. Typing indicator while pending. Input bg #F7F8F9 radius 14px; round ink send button 48px. Enter sends, Shift+Enter newline, disabled while sending, auto-scroll. Initial greeting uses profile name.
- Your day: title "your day", "Re-plan" secondary pill, subline "N of M done · built around your 9–5", optional toast (bg #F1EBF8, text #4A2A73). Tasks sorted by start: time column (46px) + card with 10px category dot, title (600, 15px), range + wellbeing type tag (ink on tint pill). Locked = #F4F5F7 bg + lock icon, no buttons. Pending = 44px done (check) and skip buttons. Done = 60% opacity + "Done". Skipped = 60% opacity, strikethrough, "Undo" link. Current task: ink border + "Now" pill. Optimistic updates with rollback.
- Skip toast: "No worries — skipped for today. I will find a better slot tomorrow."
- Mobile <1024px: header shrinks; rings become a strip of five 40px rings with labels under; bottom tab bar "Chat" / "My Day" (active tab: blush bg, coral text).
- Loading skeletons for timeline, toast for mutation errors.

## Structure

src/api, src/mocks, src/theme, src/auth (AuthProvider, RequireAuth), src/components (Logo, Header, ProgressRing, ChatPanel, MessageBubble, QuickReplies, Timeline, TaskCard, BottomTabs, Toast, PillButton, CategoryChip), src/pages (Login, Onboarding, Main), src/hooks (useAuth, useProfile, useSchedule, useChat, useTaskActions), src/utils/time.ts. Replace the placeholder App and its test.

## Tests (Vitest + RTL + MSW node server in setup, resetMockState + localStorage.clear between tests)

- utils/time: isNow, sort, format
- ProgressRing stroke offset at 0, 0.5, 1
- TaskCard: buttons hidden for locked/done; "Now" pill (fake timers); skipped shows Undo
- Login: wrong password shows error; correct login stores token and routes to /onboarding when profile 404
- Signup toggle switches copy and calls signup
- Onboarding 3-step flow submits correct Profile and navigates to /
- Main: send chat shows user bubble, typing indicator, then reply; quick reply sends
- Complete updates ring; skip shows toast; undo restores
- Unauthenticated visit to / redirects to /login; 401 from API logs out

Update README.md with run/test commands, mock login (any email + "password"), and how to switch to the real backend (VITE_USE_MOCKS=false, VITE_API_URL).
