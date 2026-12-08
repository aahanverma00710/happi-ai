import { useSchedule } from '../hooks/useSchedule'
import { useTaskActions } from '../hooks/useTaskActions'
import { formatWorkHours, sortByStart } from '../utils/time'
import { PillButton } from './PillButton'
import { TaskCard } from './TaskCard'
import { Toast } from './Toast'

interface TimelineProps {
  date: string
  workStart: string
  workEnd: string
  onReplan?: () => void
  replanDisabled?: boolean
  className?: string
}

function TimelineSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your day" className="space-y-3">
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} data-testid="timeline-skeleton" className="flex gap-3">
          <div className="mt-4 h-3 w-[46px] animate-pulse rounded bg-subtle" />
          <div className="h-[68px] flex-1 animate-pulse rounded-2xl border border-line bg-subtle" />
        </div>
      ))}
    </div>
  )
}

export function Timeline({ date, workStart, workEnd, onReplan, replanDisabled, className = '' }: TimelineProps) {
  const { data, isPending, isError, refetch } = useSchedule(date)
  const { complete, skip, undo, notice, dismissNotice } = useTaskActions(date)

  const tasks = data ? sortByStart(data.tasks) : []
  const trackable = tasks.filter((t) => t.status !== 'locked')
  const doneCount = trackable.filter((t) => t.status === 'done').length

  return (
    <section aria-labelledby="your-day-title" className={`flex min-h-0 flex-col rounded-card border border-line bg-white ${className}`}>
      <div className="px-6 pt-5 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="your-day-title" className="text-lg font-bold text-ink">
            your day
          </h2>
          <PillButton variant="secondary" onClick={onReplan} disabled={replanDisabled} className="text-sm">
            Re-plan
          </PillButton>
        </div>
        <p className="mt-1 text-sm text-body">
          {data ? `${doneCount} of ${trackable.length} done` : '…'} · built around your {formatWorkHours(workStart, workEnd)}
        </p>
        {notice && <Toast message={notice} tone="notice" onDismiss={dismissNotice} className="mt-3" />}
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {isPending ? (
          <TimelineSkeleton />
        ) : isError ? (
          <div className="rounded-2xl bg-subtle p-6 text-center text-body">
            <p>We couldn't load your day just yet.</p>
            <PillButton className="mt-3" onClick={() => void refetch()}>
              Try again
            </PillButton>
          </div>
        ) : tasks.length === 0 ? (
          <p className="rounded-2xl bg-subtle p-6 text-center text-body">A blank canvas! Tell hapi a goal and we'll fill it with something good.</p>
        ) : (
          <ol aria-label="Tasks" className="space-y-2.5">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onComplete={complete} onSkip={skip} onUndo={undo} />
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
