import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { queryKeys } from '../api/queryClient'
import type { Schedule, TaskStatus } from '../api/types'
import { withTaskStatus } from '../utils/schedule'
import { useToast } from './useToast'

export const SKIP_MESSAGE = 'No worries — skipped for today. I will find a better slot tomorrow.'
export const TASK_ERROR_MESSAGE = "That didn't save just now — no stress, let's try again in a moment."
const NOTICE_MS = 6000

interface Snapshot {
  previous?: Schedule
}

/**
 * Complete / skip / undo with optimistic updates that roll back on error.
 * `notice` is the gentle in-card message shown after a skip.
 */
export function useTaskActions(date: string) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const key = queryKeys.schedule(date)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(null), NOTICE_MS)
    return () => clearTimeout(id)
  }, [notice])

  function useStatusMutation(request: (id: string) => Promise<Schedule>, optimisticStatus: TaskStatus, onDone?: () => void) {
    return useMutation({
      mutationFn: request,
      onMutate: async (taskId: string): Promise<Snapshot> => {
        await queryClient.cancelQueries({ queryKey: key })
        const previous = queryClient.getQueryData<Schedule>(key)
        if (previous) queryClient.setQueryData(key, withTaskStatus(previous, taskId, optimisticStatus))
        return { previous }
      },
      onError: (_error, _taskId, context) => {
        if (context?.previous) queryClient.setQueryData(key, context.previous)
        showToast(TASK_ERROR_MESSAGE, 'error')
      },
      onSuccess: (schedule) => {
        queryClient.setQueryData(key, { ...schedule, date })
        onDone?.()
      },
    })
  }

  const complete = useStatusMutation(api.completeTask, 'done')
  const skip = useStatusMutation(api.skipTask, 'skipped', () => setNotice(SKIP_MESSAGE))
  const undo = useStatusMutation(api.undoTask, 'pending', () => setNotice(null))

  return {
    complete: (taskId: string) => complete.mutate(taskId),
    skip: (taskId: string) => skip.mutate(taskId),
    undo: (taskId: string) => undo.mutate(taskId),
    notice,
    dismissNotice: () => setNotice(null),
  }
}
