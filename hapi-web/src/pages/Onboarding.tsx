import { useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Profile } from '../api/types'
import { Logo } from '../components/Logo'
import { PillButton } from '../components/PillButton'
import { useSaveProfile } from '../hooks/useProfile'
import { useToast } from '../hooks/useToast'
import { toMinutes } from '../utils/time'

const GOAL_SUGGESTIONS = ['Sleep better', 'Learn to code', 'Save money', 'Be more social']
const TOTAL_STEPS = 3
const TITLES = ["let's get to know your day", 'what does work look like?', "what's one goal you want to grow toward?"]

const inputClass =
  'mt-1.5 w-full min-h-12 rounded-input border border-input-line bg-page px-4 text-[15px] text-ink outline-none transition focus:border-ink focus:bg-white'

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-muted">
        {label}
      </label>
      {children}
    </div>
  )
}

export default function Onboarding() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const saveProfile = useSaveProfile()

  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [wakeTime, setWakeTime] = useState('07:00')
  const [sleepTime, setSleepTime] = useState('23:00')
  const [workStart, setWorkStart] = useState('09:00')
  const [workEnd, setWorkEnd] = useState('17:00')
  const [goal, setGoal] = useState('')

  const workHoursValid = Boolean(workStart && workEnd) && toMinutes(workEnd) > toMinutes(workStart)
  const canContinue =
    step === 1 ? name.trim() !== '' && Boolean(wakeTime && sleepTime) : step === 2 ? workHoursValid : goal.trim() !== ''

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canContinue || saveProfile.isPending) return
    if (step < TOTAL_STEPS) {
      setStep(step + 1)
      return
    }
    const profile: Profile = { name: name.trim(), wakeTime, sleepTime, workStart, workEnd, goals: [goal.trim()] }
    saveProfile.mutate(profile, {
      onSuccess: () => navigate('/', { replace: true }),
      onError: () => showToast("We couldn't save that just yet — mind trying again?", 'error'),
    })
  }

  return (
    <div className="bg-glow flex min-h-dvh flex-col items-center px-4 py-8">
      <Logo />
      <form
        onSubmit={onSubmit}
        aria-labelledby="onboarding-title"
        className="mt-8 w-full max-w-[540px] rounded-[24px] border border-line bg-white p-8 shadow-login"
      >
        <div className="flex gap-2" aria-hidden="true">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < step ? 'bg-coral' : 'bg-track'}`} />
          ))}
        </div>
        <p className="mt-4 text-sm font-bold text-coral-ink" aria-live="polite">
          step {step} of {TOTAL_STEPS}
        </p>
        <h1 id="onboarding-title" className="mt-1 text-[32px] leading-tight font-bold text-ink">
          {TITLES[step - 1]}
        </h1>

        <div className="mt-6 space-y-4">
          {step === 1 && (
            <>
              <Field id="name" label="Your name">
                <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" autoFocus />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field id="wake" label="Wake time">
                  <input id="wake" type="time" className={inputClass} value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
                </Field>
                <Field id="sleep" label="Sleep time">
                  <input id="sleep" type="time" className={inputClass} value={sleepTime} onChange={(e) => setSleepTime(e.target.value)} />
                </Field>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field id="work-start" label="Work starts">
                  <input id="work-start" type="time" className={inputClass} value={workStart} onChange={(e) => setWorkStart(e.target.value)} />
                </Field>
                <Field id="work-end" label="Work ends">
                  <input id="work-end" type="time" className={inputClass} value={workEnd} onChange={(e) => setWorkEnd(e.target.value)} />
                </Field>
              </div>
              {!workHoursValid && <p className="text-sm font-semibold text-coral-ink">Work end should be a little after work start.</p>}
            </>
          )}

          {step === 3 && (
            <>
              <Field id="goal" label="Your goal">
                <input id="goal" className={inputClass} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. Read more" autoFocus />
              </Field>
              <div role="group" aria-label="Goal ideas" className="flex flex-wrap gap-2">
                {GOAL_SUGGESTIONS.map((s) => {
                  const selected = goal === s
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setGoal(s)}
                      aria-pressed={selected}
                      className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition ${
                        selected ? 'border-coral bg-blush text-coral-ink' : 'border-input-line bg-white text-ink hover:bg-subtle'
                      }`}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between">
          {step > 1 ? (
            <button type="button" onClick={() => setStep(step - 1)} className="min-h-11 px-2 text-sm font-bold text-body hover:text-ink">
              Back
            </button>
          ) : (
            <span />
          )}
          <PillButton type="submit" withArrow={step === TOTAL_STEPS} disabled={!canContinue || saveProfile.isPending}>
            {step < TOTAL_STEPS ? 'Next' : 'Build my day'}
          </PillButton>
        </div>
      </form>
      <p className="mt-6 max-w-[540px] text-center text-sm text-body">
        You can change any of this later. Your data stays private and is never sold.
      </p>
    </div>
  )
}
