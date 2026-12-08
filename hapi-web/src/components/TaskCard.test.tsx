import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Task } from '../api/types'
import { TaskCard } from './TaskCard'

const base: Task = {
  id: 't3',
  title: 'Breathing break',
  start: '13:00',
  end: '13:05',
  category: 'health',
  wellbeingType: 'emotional',
  status: 'pending',
}

const renderCard = (task: Partial<Task> = {}, handlers: { onUndo?: (id: string) => void } = {}) =>
  render(
    <ul>
      <TaskCard task={{ ...base, ...task }} onComplete={() => {}} onSkip={() => {}} {...handlers} />
    </ul>,
  )

describe('TaskCard', () => {
  it('shows done and skip buttons plus the wellbeing tag for pending tasks', () => {
    renderCard()
    expect(screen.getByRole('button', { name: 'Mark Breathing break done' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Skip Breathing break' })).toBeInTheDocument()
    expect(screen.getByText('emotional')).toBeInTheDocument()
  })

  it('hides actions for locked tasks and shows a lock', () => {
    renderCard({ title: 'Work', start: '09:00', end: '17:00', status: 'locked', category: null, wellbeingType: null })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Locked' })).toBeInTheDocument()
  })

  it('hides actions for done tasks and shows "Done"', () => {
    renderCard({ status: 'done' })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('Done')).toBeInTheDocument()
  })

  it('shows Undo for skipped tasks, with strikethrough', async () => {
    const onUndo = vi.fn()
    renderCard({ status: 'skipped' }, { onUndo })
    expect(screen.queryByRole('button', { name: 'Skip Breathing break' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Breathing break' })).toHaveClass('line-through')
    await userEvent.click(screen.getByRole('button', { name: 'Undo skip Breathing break' }))
    expect(onUndo).toHaveBeenCalledWith('t3')
  })

  it('shows the "Now" pill only while the task is happening', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 9, 13, 2))
    const { unmount } = renderCard()
    expect(screen.getByText('Now')).toBeInTheDocument()
    unmount()

    vi.setSystemTime(new Date(2026, 11, 9, 13, 5))
    renderCard()
    expect(screen.queryByText('Now')).not.toBeInTheDocument()
  })
})
