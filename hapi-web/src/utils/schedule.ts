import type { Rings, Schedule, Task, TaskStatus } from '../api/types'
import { CATEGORY_KEYS } from '../theme/categories'

/** done / total per category; 0 when a category has no tasks. */
export function computeRings(tasks: readonly Task[]): Rings {
  const rings = {} as Rings
  for (const key of CATEGORY_KEYS) {
    const inCategory = tasks.filter((t) => t.category === key)
    const done = inCategory.filter((t) => t.status === 'done').length
    rings[key] = inCategory.length === 0 ? 0 : done / inCategory.length
  }
  return rings
}

/** Returns a copy of the schedule with one task's status changed and rings recomputed. */
export function withTaskStatus(schedule: Schedule, taskId: string, status: TaskStatus): Schedule {
  const tasks = schedule.tasks.map((t) => (t.id === taskId ? { ...t, status } : t))
  return { ...schedule, tasks, rings: computeRings(tasks) }
}
