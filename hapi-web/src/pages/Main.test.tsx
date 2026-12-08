import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { getMockState, resetMockState } from '../mocks/handlers'
import { server } from '../mocks/server'
import { renderApp, testProfile } from '../test/renderApp'

async function renderMain() {
  resetMockState({ profile: testProfile })
  const result = renderApp('/', { token: true })
  await screen.findByText(/Good to see you, Sam/)
  await screen.findByRole('list', { name: 'Tasks' })
  return result
}

const taskStatus = (id: string) => getMockState().tasks.find((t) => t.id === id)?.status

describe('Main page – layout', () => {
  it('renders header rings, streak, and the sorted timeline with its summary', async () => {
    await renderMain()
    const header = screen.getByRole('banner')
    expect(within(header).getByLabelText('hapi')).toBeInTheDocument()
    expect(within(header).getByRole('img', { name: 'health 50%' })).toBeInTheDocument() // walk done, breathing pending
    for (const label of ['lifestyle', 'connection', 'intelligence', 'purpose']) {
      expect(within(header).getByRole('img', { name: `${label} 0%` })).toBeInTheDocument()
    }
    expect(within(header).getByText('5-day streak')).toBeInTheDocument()
    expect(within(header).getByRole('img', { name: 'Sam' })).toBeInTheDocument()

    expect(screen.getByText('1 of 7 done · built around your 9–5')).toBeInTheDocument()
    const titles = within(screen.getByRole('list', { name: 'Tasks' }))
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
    expect(titles).toEqual([
      'Zone-2 walk',
      'Work',
      'Breathing break',
      'Calculus on Khan Academy',
      'Call a friend',
      'Journal: why engineering?',
      'Budget check-in',
      'Wind-down, no screens',
    ])
  })
})

describe('Main page – chat', () => {
  it('shows the user bubble, a typing indicator, then hapi’s reply', async () => {
    const { user } = await renderMain()
    const input = screen.getByLabelText('Message hapi')
    await user.type(input, 'Hello there{Enter}')

    const log = screen.getByRole('log', { name: 'Conversation' })
    expect(within(log).getByText('Hello there')).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'hapi is typing' })).toBeInTheDocument()
    expect(input).toBeDisabled()
    expect(input).toHaveValue('')

    expect(await within(log).findByText(/I'm here with you/, {}, { timeout: 3000 })).toBeInTheDocument()
    expect(screen.queryByRole('status', { name: 'hapi is typing' })).not.toBeInTheDocument()
    expect(input).toBeEnabled()
  })

  it('Shift+Enter adds a newline instead of sending', async () => {
    const { user } = await renderMain()
    const input = screen.getByLabelText('Message hapi')
    await user.type(input, 'line one{Shift>}{Enter}{/Shift}line two')
    expect(input).toHaveValue('line one\nline two')
    expect(screen.queryByRole('status', { name: 'hapi is typing' })).not.toBeInTheDocument()
  })

  it('sends a quick reply when its chip is clicked', async () => {
    const { user } = await renderMain()
    const chips = screen.getByRole('group', { name: 'Suggested replies' })
    await user.click(within(chips).getByRole('button', { name: 'Make it lighter' }))

    const log = screen.getByRole('log', { name: 'Conversation' })
    expect(within(log).getByText('Make it lighter', { selector: 'p' })).toBeInTheDocument()
    expect(await within(log).findByText(/let's keep today gentle/, {}, { timeout: 3000 })).toBeInTheDocument()
    expect(within(screen.getByRole('group', { name: 'Suggested replies' })).getByRole('button', { name: 'Looks good' })).toBeInTheDocument()
  })

  it('refreshes the timeline when chat changes the schedule', async () => {
    const { user } = await renderMain()
    await user.type(screen.getByLabelText('Message hapi'), 'I have a new goal{Enter}')
    expect(await screen.findByText('First step toward your new goal', {}, { timeout: 3000 })).toBeInTheDocument()
  })

  it('Re-plan asks hapi through the chat', async () => {
    const { user } = await renderMain()
    await user.click(screen.getByRole('button', { name: 'Re-plan' }))
    const log = screen.getByRole('log', { name: 'Conversation' })
    expect(within(log).getByText('Can you re-plan the rest of my day?')).toBeInTheDocument()
    expect(await within(log).findByText(/looked over the rest of your day/, {}, { timeout: 3000 })).toBeInTheDocument()
  })
})

describe('Main page – task actions', () => {
  it('completing a task updates its category ring and the summary', async () => {
    const { user } = await renderMain()
    await user.click(screen.getByRole('button', { name: 'Mark Breathing break done' }))

    expect(await screen.findByRole('img', { name: 'health 100%' })).toBeInTheDocument()
    expect(screen.getByTestId('task-t3')).toHaveAttribute('data-status', 'done')
    expect(screen.getByText(/^2 of 7 done/)).toBeInTheDocument()
    await waitFor(() => expect(taskStatus('t3')).toBe('done'))
  })

  it('rolls back and shows an error toast when completing fails', async () => {
    server.use(http.post('*/api/tasks/:id/complete', () => HttpResponse.json({ error: 'boom' }, { status: 500 })))
    const { user } = await renderMain()
    await user.click(screen.getByRole('button', { name: 'Mark Breathing break done' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/no stress/i)
    expect(screen.getByTestId('task-t3')).toHaveAttribute('data-status', 'pending')
    expect(screen.getByRole('img', { name: 'health 50%' })).toBeInTheDocument()
  })

  it('skip shows the gentle toast, and undo restores the task', async () => {
    const { user } = await renderMain()
    await user.click(screen.getByRole('button', { name: 'Skip Call a friend' }))

    expect(await screen.findByText('No worries — skipped for today. I will find a better slot tomorrow.')).toBeInTheDocument()
    const card = screen.getByTestId('task-t5')
    expect(card).toHaveAttribute('data-status', 'skipped')
    await waitFor(() => expect(taskStatus('t5')).toBe('skipped'))

    await user.click(within(card).getByRole('button', { name: 'Undo skip Call a friend' }))

    expect(await screen.findByRole('button', { name: 'Skip Call a friend' })).toBeInTheDocument()
    expect(screen.getByTestId('task-t5')).toHaveAttribute('data-status', 'pending')
    await waitFor(() => expect(taskStatus('t5')).toBe('pending'))
  })
})
