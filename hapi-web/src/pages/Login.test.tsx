import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TOKEN_KEY } from '../auth/tokenStore'
import { getMockState } from '../mocks/handlers'
import { renderApp } from '../test/renderApp'

describe('Login', () => {
  it('shows a gentle inline error for a wrong password and stores no token', async () => {
    const { user } = renderApp('/login')
    await user.type(screen.getByLabelText('Email'), 'sam@example.com')
    await user.type(screen.getByLabelText('Password'), 'nope')
    await user.click(screen.getByRole('button', { name: 'sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent("That email and password don't match. Try again?")
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    expect(screen.getByTestId('location')).toHaveTextContent('/login')
  })

  it('stores the token and routes to /onboarding when the profile is 404', async () => {
    const { user } = renderApp('/login')
    await user.type(screen.getByLabelText('Email'), 'sam@example.com')
    await user.type(screen.getByLabelText('Password'), 'password')
    await user.click(screen.getByRole('button', { name: 'sign in' }))

    expect(await screen.findByRole('heading', { name: "let's get to know your day" })).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent('/onboarding')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('mock-token')
  })

  it('toggles to signup mode, switches copy and calls signup', async () => {
    const { user } = renderApp('/login')
    expect(screen.getByRole('heading', { name: 'sign in' })).toBeInTheDocument()
    expect(screen.getByText('Good to see you again.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Create an account' }))

    expect(screen.getByRole('heading', { name: 'create your account' })).toBeInTheDocument()
    expect(screen.queryByText('forgot password?')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Email'), 'new@example.com')
    await user.type(screen.getByLabelText('Password'), 'anything-goes')
    await user.click(screen.getByRole('button', { name: 'get started' }))

    expect(await screen.findByRole('heading', { name: "let's get to know your day" })).toBeInTheDocument()
    expect(getMockState().signups).toEqual(['new@example.com'])
    expect(localStorage.getItem(TOKEN_KEY)).toBe('mock-token')
  })

  it('keeps social sign-in disabled for now', () => {
    renderApp('/login')
    for (const name of ['Continue with Google', 'Continue with Apple']) {
      const button = screen.getByRole('button', { name })
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('title', 'Coming soon')
    }
  })
})
