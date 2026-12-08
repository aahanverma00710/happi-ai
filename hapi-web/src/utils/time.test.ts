import { describe, expect, it } from 'vitest'
import { formatDayLabel, formatWorkHours, formatTime, formatTimeRange, fromMinutes, isNow, sortByStart, toISODate, toMinutes } from './time'

const at = (h: number, m: number) => new Date(2026, 11, 9, h, m)

describe('isNow', () => {
  it('is true inside the range and at its start', () => {
    expect(isNow('07:00', '07:30', at(7, 0))).toBe(true)
    expect(isNow('07:00', '07:30', at(7, 15))).toBe(true)
  })

  it('is false before the start and at the (exclusive) end', () => {
    expect(isNow('07:00', '07:30', at(6, 59))).toBe(false)
    expect(isNow('07:00', '07:30', at(7, 30))).toBe(false)
  })

  it('handles ranges that cross midnight', () => {
    expect(isNow('23:30', '00:30', at(23, 45))).toBe(true)
    expect(isNow('23:30', '00:30', at(0, 10))).toBe(true)
    expect(isNow('23:30', '00:30', at(1, 0))).toBe(false)
  })
})

describe('sortByStart', () => {
  it('sorts by start then end without mutating the input', () => {
    const input = [
      { id: 'c', start: '18:00', end: '18:20' },
      { id: 'b', start: '09:00', end: '17:00' },
      { id: 'a', start: '09:00', end: '09:30' },
      { id: 'd', start: '07:00', end: '07:30' },
    ]
    const sorted = sortByStart(input)
    expect(sorted.map((t) => t.id)).toEqual(['d', 'a', 'b', 'c'])
    expect(input[0].id).toBe('c')
  })
})

describe('formatting', () => {
  it('converts between HH:mm and minutes', () => {
    expect(toMinutes('13:05')).toBe(785)
    expect(fromMinutes(785)).toBe('13:05')
    expect(fromMinutes(1440 + 30)).toBe('00:30')
  })

  it('formats 12-hour times', () => {
    expect(formatTime('00:15')).toBe('12:15 AM')
    expect(formatTime('07:00')).toBe('7:00 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
    expect(formatTime('13:05')).toBe('1:05 PM')
  })

  it('formats ranges, sharing the period when possible', () => {
    expect(formatTimeRange('07:00', '07:30')).toBe('7:00 – 7:30 AM')
    expect(formatTimeRange('11:30', '12:15')).toBe('11:30 AM – 12:15 PM')
  })

  it('formats the header date and ISO date', () => {
    expect(formatDayLabel(at(9, 0))).toBe('wed, 9 dec')
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('formats work hours casually', () => {
    expect(formatWorkHours('09:00', '17:00')).toBe('9–5')
    expect(formatWorkHours('08:30', '16:30')).toBe('8:30–4:30')
    expect(formatWorkHours('12:00', '20:00')).toBe('12–8')
  })
})
