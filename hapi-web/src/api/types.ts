import type { Category } from '../theme/categories'

export type { Category }

export interface User {
  id: string
  email: string
  name: string
}

export interface Credentials {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface Profile {
  name: string
  /** "HH:mm" */
  wakeTime: string
  sleepTime: string
  workStart: string
  workEnd: string
  goals: string[]
}

export type TaskStatus = 'pending' | 'done' | 'skipped' | 'locked'

export interface Task {
  id: string
  title: string
  start: string
  end: string
  category: Category | null
  wellbeingType: string | null
  status: TaskStatus
}

export type Rings = Record<Category, number>

export interface Schedule {
  /** "YYYY-MM-DD" */
  date: string
  tasks: Task[]
  rings: Rings
  streakDays: number
}

export interface ChatRequest {
  message: string
}

export interface ChatResponse {
  reply: string
  quickReplies: string[]
  scheduleChanged: boolean
}
