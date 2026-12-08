import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler } from '../api/client'
import type { AuthResponse, User } from '../api/types'
import { AuthContext } from './authContext'
import { tokenStore } from './tokenStore'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => tokenStore.get())
  const [user, setUser] = useState<User | null>(null)

  const signOut = useCallback(() => {
    tokenStore.clear()
    setToken(null)
    setUser(null)
    // Defer so we never tear down the cache from inside a running query function.
    queueMicrotask(() => queryClient.clear())
  }, [queryClient])

  const signIn = useCallback(
    (response: AuthResponse) => {
      queryClient.clear()
      tokenStore.set(response.token)
      setToken(response.token)
      setUser(response.user)
    },
    [queryClient],
  )

  useEffect(() => {
    setUnauthorizedHandler(signOut)
    return () => setUnauthorizedHandler(null)
  }, [signOut])

  const value = useMemo(
    () => ({ token, user, isAuthenticated: token !== null, signIn, signOut }),
    [token, user, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
