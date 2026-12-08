import { useQuery } from '@tanstack/react-query'
import { api } from '../api/client'
import { queryKeys } from '../api/queryClient'

export function useSchedule(date: string) {
  return useQuery({
    queryKey: queryKeys.schedule(date),
    queryFn: () => api.getSchedule(date),
  })
}
