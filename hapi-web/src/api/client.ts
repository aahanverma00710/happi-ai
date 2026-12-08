import { tokenStore } from '../auth/tokenStore'
import type { AuthResponse, ChatResponse, Credentials, Profile, Schedule } from './types'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

let onUnauthorized: (() => void) | null = null

/** Called (after the token is cleared) whenever an authenticated request gets a 401. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler
}

function buildUrl(path: string): string {
  if (BASE_URL) return `${BASE_URL}${path}`
  return new URL(path, window.location.origin).toString()
}

interface RequestOptions {
  method?: string
  body?: unknown
  /** Auth endpoints: send no token, and a 401 is a normal "wrong credentials" error. */
  anonymous?: boolean
}

async function request<T>(path: string, { method = 'GET', body, anonymous = false }: RequestOptions = {}): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  const token = anonymous ? null : tokenStore.get()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(buildUrl(path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!res.ok) {
    if (res.status === 401 && !anonymous) {
      tokenStore.clear()
      onUnauthorized?.()
    }
    throw new ApiError(res.status, `${method} ${path} failed with status ${res.status}`)
  }
  return (await res.json()) as T
}

const taskPath = (id: string, action: string) => `/api/tasks/${encodeURIComponent(id)}/${action}`

export const api = {
  login: (credentials: Credentials) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: credentials, anonymous: true }),
  signup: (credentials: Credentials) =>
    request<AuthResponse>('/api/auth/signup', { method: 'POST', body: credentials, anonymous: true }),

  getProfile: () => request<Profile>('/api/profile'),
  putProfile: (profile: Profile) => request<Profile>('/api/profile', { method: 'PUT', body: profile }),

  sendChat: (message: string) => request<ChatResponse>('/api/chat', { method: 'POST', body: { message } }),

  getSchedule: (date: string) => request<Schedule>(`/api/schedule?date=${encodeURIComponent(date)}`),
  completeTask: (id: string) => request<Schedule>(taskPath(id, 'complete'), { method: 'POST' }),
  skipTask: (id: string) => request<Schedule>(taskPath(id, 'skip'), { method: 'POST' }),
  /** Not in the original API list: restores a skipped task to pending. */
  undoTask: (id: string) => request<Schedule>(taskPath(id, 'undo'), { method: 'POST' }),
}
