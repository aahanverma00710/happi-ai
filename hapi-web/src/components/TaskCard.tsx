import type { Task } from '../api/types'
import { useNow } from '../hooks/useNow'
import { categoryStyle } from '../theme/categories'
import { formatTimeRange, isNow } from '../utils/time'
import { CategoryDot } from './CategoryChip'

interface TaskCardProps {
  task: Task
  onComplete?: (id: string) => void
  onSkip?: (id: string) => void
  onUndo?: (id: string) => void
  /** Override the clock (defaults to a ticking current time). */
  now?: Date
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function SkipIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6l7 6-7 6M17 6v12" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-label="Locked" role="img">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

export function TaskCard({ task, onComplete, onSkip, onUndo, now: nowOverride }: TaskCardProps) {
  const tick = useNow()
  const now = nowOverride ?? tick
  const { status } = task
  const isLocked = status === 'locked'
  const isDone = status === 'done'
  const isSkipped = status === 'skipped'
  const style = categoryStyle(isLocked ? null : task.category)
  const current = !isSkipped && !isDone && isNow(task.start, task.end, now)

  return (
    <li data-testid={`task-${task.id}`} data-status={status} className="flex gap-3">
      <div className="w-[46px] shrink-0 pt-4 text-xs font-semibold text-body tabular-nums">{task.start}</div>
      <div
        className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl border p-3.5 transition ${
          current ? 'border-ink' : 'border-line'
        } ${isLocked ? 'bg-subtle' : 'bg-white'} ${isDone || isSkipped ? 'opacity-60' : ''}`}
      >
        <CategoryDot color={style.color} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className={`truncate text-[15px] font-semibold text-ink ${isSkipped ? 'line-through' : ''}`}>{task.title}</h3>
            {current && <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-white">Now</span>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-body">
            <time>{formatTimeRange(task.start, task.end)}</time>
            {task.wellbeingType && !isLocked && (
              <span className="rounded-full px-2 py-0.5 font-semibold lowercase" style={{ backgroundColor: style.tint, color: style.ink }}>
                {task.wellbeingType}
              </span>
            )}
          </div>
        </div>

        {isLocked && (
          <span className="text-body">
            <LockIcon />
          </span>
        )}

        {isDone && (
          <span className="flex items-center gap-1 text-xs font-bold text-ink">
            <CheckIcon /> Done
          </span>
        )}

        {isSkipped && (
          <button
            type="button"
            onClick={() => onUndo?.(task.id)}
            aria-label={`Undo skip ${task.title}`}
            className="min-h-11 px-2 text-sm font-bold text-coral-ink underline underline-offset-2"
          >
            Undo
          </button>
        )}

        {status === 'pending' && (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => onComplete?.(task.id)}
              aria-label={`Mark ${task.title} done`}
              title="Done"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white transition hover:bg-muted"
            >
              <CheckIcon />
            </button>
            <button
              type="button"
              onClick={() => onSkip?.(task.id)}
              aria-label={`Skip ${task.title}`}
              title="Skip"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-input-line bg-white text-ink transition hover:bg-subtle"
            >
              <SkipIcon />
            </button>
          </div>
        )}
      </div>
    </li>
  )
}
