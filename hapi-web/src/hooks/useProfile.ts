import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '../api/client'
import { queryKeys } from '../api/queryClient'
import type { Profile } from '../api/types'

/** Resolves to the profile, or `null` when the user hasn't onboarded yet (404). */
export function useProfile() {
  return useQuery<Profile | null>({
    queryKey: queryKeys.profile,
    queryFn: async () => {
      try {
        return await api.getProfile()
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
      }
    },
  })
}

export function useSaveProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (profile: Profile) => api.putProfile(profile),
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.profile, profile)
      void queryClient.invalidateQueries({ queryKey: queryKeys.scheduleAll })
    },
  })
}
