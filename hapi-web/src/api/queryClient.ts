import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './client'

export function createQueryClient(options: { retry?: boolean } = {}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry:
          options.retry === false
            ? false
            : (failureCount, error) =>
                !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
      },
      mutations: { retry: false },
    },
  })
}

export const queryKeys = {
  profile: ['profile'] as const,
  scheduleAll: ['schedule'] as const,
  schedule: (date: string) => ['schedule', date] as const,
}
