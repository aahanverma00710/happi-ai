import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { TOKEN_KEY } from './auth/tokenStore'
import { resetMockState } from './mocks/handlers'
import { server } from './mocks/server'
import { renderApp, testProfile } from './test/renderApp'

describe('App routing and auth', () => {
  it('redirects an unauthenticated visit to / to /login', () => {
    renderApp('/')
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(screen.getByRole('heading', { name: 'sign in' })).toBeInTheDocument()
  })

  it('redirects to /onboarding when authenticated without a profile', async () => {
    renderApp('/', { token: true })
    expect(await screen.findByRole('heading', { name: "let's get to know your day" })).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/onboarding')
  })

  it('shows the main page when authenticated with a profile', async () => {
    resetMockState({ profile: testProfile })
    renderApp('/', { token: true })
    expect(await screen.findByText(/Good to see you, Sam/)).toBeInTheDocument()
  })

  it('sends a signed-in visitor from /login to the app', async () => {
    resetMockState({ profile: testProfile })
    renderApp('/login', { token: true })
    expect(await screen.findByText(/Good to see you, Sam/)).toBeInTheDocument()
  })

  it('logs out on a 401 (stale token): clears it and returns to /login', async () => {
    resetMockState({ profile: testProfile })
    renderApp('/', { token: 'expired-token' })
    expect(await screen.findByRole('heading', { name: 'sign in' })).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('logs out when any API call returns 401 mid-session', async () => {
    resetMockState({ profile: testProfile })
    server.use(http.get('*/api/schedule', () => HttpResponse.json({ error: 'expired' }, { status: 401 })))
    renderApp('/', { token: true })
    expect(await screen.findByRole('heading', { name: 'sign in' })).toBeInTheDocument()
    await waitFor(() => expect(localStorage.getItem(TOKEN_KEY)).toBeNull())
  })
})
