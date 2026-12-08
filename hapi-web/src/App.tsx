import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { createQueryClient } from './api/queryClient'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAuth } from './auth/RequireAuth'
import { Logo } from './components/Logo'
import { PillButton } from './components/PillButton'
import { ToastProvider } from './components/Toast'
import { useAuth } from './hooks/useAuth'
import { useProfile } from './hooks/useProfile'
import Login from './pages/Login'
import Main from './pages/Main'
import Onboarding from './pages/Onboarding'

function Splash({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-page p-6 text-center text-body">
      <Logo />
      {children}
    </div>
  )
}

function MainRoute() {
  const { data: profile, isPending, isError, refetch } = useProfile()
  if (isPending) return <Splash>Getting your day ready…</Splash>
  if (isError)
    return (
      <Splash>
        <p>We couldn't reach hapi just now.</p>
        <PillButton onClick={() => void refetch()}>Try again</PillButton>
      </Splash>
    )
  if (!profile) return <Navigate to="/onboarding" replace />
  return <Main profile={profile} />
}

function LoginRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : <Login />
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route element={<RequireAuth />}>
          <Route path="/" element={<MainRoute />} />
          <Route path="/onboarding" element={<Onboarding />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}

export function AppProviders({ client, children }: { client: QueryClient; children: ReactNode }) {
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  )
}

export default function App() {
  const [client] = useState(() => createQueryClient())
  return (
    <AppProviders client={client}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProviders>
  )
}
