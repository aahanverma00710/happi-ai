import { useMutation } from '@tanstack/react-query'
import { useId, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Credentials } from '../api/types'
import { CategoryChip } from '../components/CategoryChip'
import { Logo } from '../components/Logo'
import { PillButton } from '../components/PillButton'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { CATEGORY_KEYS } from '../theme/categories'

const BAD_CREDENTIALS = "That email and password don't match. Try again?"
const GENERIC_ERROR = 'Something went wrong on our side — please try again in a moment.'

const inputClass =
  'mt-1.5 w-full min-h-12 rounded-input border border-input-line bg-page px-4 text-[15px] text-ink outline-none transition focus:border-ink focus:bg-white'

export default function Login() {
  const [params, setParams] = useSearchParams()
  const isSignup = params.get('mode') === 'signup'
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const { showToast } = useToast()
  const ids = { email: useId(), password: useId() }

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const auth = useMutation({
    mutationFn: (credentials: Credentials) => (isSignup ? api.signup(credentials) : api.login(credentials)),
    onSuccess: (response) => {
      signIn(response)
      navigate('/', { replace: true })
    },
  })

  const errorMessage = auth.error
    ? auth.error instanceof ApiError && auth.error.status === 401
      ? BAD_CREDENTIALS
      : GENERIC_ERROR
    : null

  function toggleMode() {
    auth.reset()
    setParams(isSignup ? {} : { mode: 'signup' }, { replace: true })
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password || auth.isPending) return
    auth.mutate({ email: email.trim(), password })
  }

  return (
    <div className="bg-glow min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <button type="button" onClick={toggleMode} className="min-h-11 px-2 text-sm font-bold text-ink hover:underline">
          {isSignup ? 'sign in' : 'create an account'}
        </button>
      </header>

      <main className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-12 px-6 pt-6 pb-16 lg:pt-16">
        <div className="min-w-[280px] flex-[1_1_420px]">
          <h1 className="text-[44px] leading-[1.02] tracking-[-0.03em] text-ink lg:text-[72px]">
            <span className="block font-light">welcome back to</span>
            <span className="block font-extrabold">happiness ai</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-body">
            Your companion hapi has your day ready: small steps toward the goals that matter to you.
          </p>
          <ul aria-label="Wellbeing areas" className="mt-8 flex flex-wrap gap-2.5">
            {CATEGORY_KEYS.map((key) => (
              <li key={key}>
                <CategoryChip category={key} />
              </li>
            ))}
          </ul>
        </div>

        <section aria-labelledby="auth-title" className="w-full max-w-[440px] flex-[0_1_440px] rounded-[28px] border border-line bg-white p-8 shadow-login">
          <h2 id="auth-title" className="text-[28px] font-bold text-ink">
            {isSignup ? 'create your account' : 'sign in'}
          </h2>
          <p className="mt-1 text-body">{isSignup ? "Let's build a day that feels like yours." : 'Good to see you again.'}</p>

          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor={ids.email} className="text-sm font-semibold text-muted">
                Email
              </label>
              <input id={ids.email} type="email" autoComplete="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor={ids.password} className="text-sm font-semibold text-muted">
                  Password
                </label>
                {!isSignup && (
                  <a
                    href="#forgot-password"
                    onClick={(e) => {
                      e.preventDefault()
                      showToast('Password reset is coming soon — hang tight.')
                    }}
                    className="text-sm font-semibold text-coral-ink hover:underline"
                  >
                    forgot password?
                  </a>
                )}
              </div>
              <input
                id={ids.password}
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                className={inputClass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <PillButton type="submit" withArrow disabled={!email.trim() || !password || auth.isPending} className="w-full justify-between">
              {isSignup ? 'get started' : 'sign in'}
            </PillButton>

            {errorMessage && (
              <p role="alert" className="rounded-input bg-blush px-4 py-3 text-sm font-semibold text-coral-ink">
                {errorMessage}
              </p>
            )}
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-semibold text-body">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="space-y-3">
            <PillButton variant="secondary" disabled title="Coming soon" className="w-full">
              Continue with Google
            </PillButton>
            <PillButton variant="secondary" disabled title="Coming soon" className="w-full">
              Continue with Apple
            </PillButton>
          </div>

          <p className="mt-6 text-center text-sm text-body">
            {isSignup ? 'Already have an account? ' : 'New to hapi? '}
            <button type="button" onClick={toggleMode} className="min-h-11 font-bold text-ink hover:underline">
              {isSignup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </section>
      </main>
    </div>
  )
}
