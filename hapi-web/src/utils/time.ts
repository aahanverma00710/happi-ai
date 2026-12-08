/** Parse "HH:mm" into minutes since midnight. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Minutes since midnight -> "HH:mm" (wraps at 24h). */
export function fromMinutes(total: number): string {
  const wrapped = ((Math.round(total) % 1440) + 1440) % 1440
  const h = Math.floor(wrapped / 60)
  const m = wrapped % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes()
}

/** "13:05" -> "1:05 PM" */
export function formatTime(hhmm: string): string {
  const minutes = toMinutes(hhmm)
  const h24 = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  const period = h24 < 12 ? 'AM' : 'PM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

/** "07:00","07:30" -> "7:00 – 7:30 AM"; spans across noon keep both periods. */
export function formatTimeRange(start: string, end: string): string {
  const s = formatTime(start)
  const e = formatTime(end)
  const sPeriod = s.slice(-2)
  if (sPeriod === e.slice(-2)) return `${s.slice(0, -3)} – ${e}`
  return `${s} – ${e}`
}

/** True when `now` falls inside [start, end). */
export function isNow(start: string, end: string, now: Date = new Date()): boolean {
  const current = minutesOfDay(now)
  const s = toMinutes(start)
  let e = toMinutes(end)
  if (e <= s) e += 1440 // range crosses midnight
  const c = current < s && e > 1440 ? current + 1440 : current
  return c >= s && c < e
}

/** Returns a new array sorted by start time, then end time. */
export function sortByStart<T extends { start: string; end: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => toMinutes(a.start) - toMinutes(b.start) || toMinutes(a.end) - toMinutes(b.end))
}

/** Local calendar date as "YYYY-MM-DD". */
export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** -> "wed, 9 dec" */
export function formatDayLabel(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}`
}

/** "09:00" -> "9", "17:30" -> "5:30" (casual 12-hour, no period). */
export function formatHourShort(hhmm: string): string {
  const minutes = toMinutes(hhmm)
  const h = Math.floor(minutes / 60) % 12 || 12
  const m = minutes % 60
  return m === 0 ? String(h) : `${h}:${String(m).padStart(2, '0')}`
}

/** "09:00","17:00" -> "9–5" */
export function formatWorkHours(start: string, end: string): string {
  return `${formatHourShort(start)}–${formatHourShort(end)}`
}
