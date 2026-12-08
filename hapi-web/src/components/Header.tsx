import type { Rings } from '../api/types'
import { CATEGORIES, CATEGORY_KEYS } from '../theme/categories'
import { formatDayLabel } from '../utils/time'
import { Logo } from './Logo'
import { ProgressRing } from './ProgressRing'

interface HeaderProps {
  date: Date
  name: string
  rings?: Rings
  streakDays?: number
  compact?: boolean
}

function Avatar({ name }: { name: string }) {
  return (
    <span
      role="img"
      aria-label={name}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush text-sm font-bold text-coral-ink"
    >
      {name.trim().charAt(0).toUpperCase() || '·'}
    </span>
  )
}

function StreakPill({ days }: { days: number }) {
  return (
    <span className="rounded-full bg-blush px-3 py-1.5 text-xs font-bold whitespace-nowrap text-coral-ink">{days}-day streak</span>
  )
}

export function Header({ date, name, rings, streakDays = 0, compact = false }: HeaderProps) {
  const ringList = CATEGORY_KEYS.map((key) => (
    <ProgressRing
      key={key}
      value={rings?.[key] ?? 0}
      color={CATEGORIES[key].color}
      label={CATEGORIES[key].label}
      size={compact ? 40 : 48}
      strokeWidth={compact ? 4 : 5}
      labelPosition={compact ? 'under' : 'beside'}
    />
  ))

  if (compact) {
    return (
      <header className="border-b border-line bg-white">
        <div className="flex items-center justify-between px-4 py-2.5">
          <Logo size={24} />
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-body">{formatDayLabel(date)}</span>
            <StreakPill days={streakDays} />
            <Avatar name={name} />
          </div>
        </div>
        <div role="group" aria-label="Wellbeing progress" className="flex justify-between gap-2 overflow-x-auto px-4 pb-3">
          {ringList}
        </div>
      </header>
    )
  }

  return (
    <header className="flex items-center justify-between gap-6 border-b border-line bg-white px-8 py-4">
      <Logo />
      <div role="group" aria-label="Wellbeing progress" className="flex items-center gap-5">
        {ringList}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-body">{formatDayLabel(date)}</span>
        <StreakPill days={streakDays} />
        <Avatar name={name} />
      </div>
    </header>
  )
}
