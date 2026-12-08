import { fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getMockState } from '../mocks/handlers'
import { renderApp } from '../test/renderApp'

describe('Onboarding', () => {
  it('walks through 3 steps, saves the profile and lands on /', async () => {
    const { user } = renderApp('/onboarding', { token: true })

    // Step 1
    expect(screen.getByText('step 1 of 3')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: "let's get to know your day" })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    await user.type(screen.getByLabelText('Your name'), 'Sam')
    fireEvent.change(screen.getByLabelText('Wake time'), { target: { value: '06:30' } })
    fireEvent.change(screen.getByLabelText('Sleep time'), { target: { value: '22:45' } })
    await user.click(screen.getByRole('button', { name: 'Next' }))

    // Step 2 (Back keeps entered values)
    expect(screen.getByText('step 2 of 3')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'what does work look like?' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByLabelText('Your name')).toHaveValue('Sam')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    fireEvent.change(screen.getByLabelText('Work starts'), { target: { value: '08:30' } })
    fireEvent.change(screen.getByLabelText('Work ends'), { target: { value: '16:30' } })
    await user.click(screen.getByRole('button', { name: 'Next' }))

    // Step 3: chip fills the input and shows as selected
    expect(screen.getByText('step 3 of 3')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: "what's one goal you want to grow toward?" })).toBeInTheDocument()
    const chip = within(screen.getByRole('group', { name: 'Goal ideas' })).getByRole('button', { name: 'Learn to code' })
    await user.click(chip)
    expect(screen.getByLabelText('Your goal')).toHaveValue('Learn to code')
    expect(chip).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Build my day' }))

    expect(await screen.findByText(/Good to see you, Sam/)).toBeInTheDocument()
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/)
    expect(getMockState().profile).toEqual({
      name: 'Sam',
      wakeTime: '06:30',
      sleepTime: '22:45',
      workStart: '08:30',
      workEnd: '16:30',
      goals: ['Learn to code'],
    })
  })
})
