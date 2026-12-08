import { createContext } from 'react'
import type { AuthResponse, User } from '../api/types'

export interface AuthContextValue {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  signIn: (response: AuthResponse) => void
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
