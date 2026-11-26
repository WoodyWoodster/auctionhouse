import { describe, expect, it } from 'vitest'
import { formatInboxTime, formatMessageDay, isSameDay } from './message-time'

const NOW = new Date(2026, 10, 26, 15, 0)

function local(year: number, month: number, day: number, hour = 9, minute = 30) {
  return new Date(year, month, day, hour, minute).toISOString()
}

describe('formatMessageDay', () => {
  it('names today and yesterday', () => {
    expect(formatMessageDay(local(2026, 10, 26), NOW)).toBe('Today')
    expect(formatMessageDay(local(2026, 10, 25, 23, 59), NOW)).toBe('Yesterday')
  })

  it('drops the year for earlier days in the same year', () => {
    expect(formatMessageDay(local(2026, 10, 20), NOW)).toBe('Nov 20')
  })

  it('keeps the year for other years', () => {
    expect(formatMessageDay(local(2025, 11, 31), NOW)).toBe('Dec 31, 2025')
  })
})

describe('formatInboxTime', () => {
  it('shows the time for a message sent today', () => {
    expect(formatInboxTime(local(2026, 10, 26), NOW)).toMatch(/^9:30\sAM$/u)
  })

  it('shows the day for an older message', () => {
    expect(formatInboxTime(local(2026, 10, 25), NOW)).toBe('Nov 25')
  })
})

describe('isSameDay', () => {
  it('compares calendar days, not elapsed hours', () => {
    expect(isSameDay(local(2026, 10, 26, 0, 5), local(2026, 10, 26, 23, 55))).toBe(true)
    expect(isSameDay(local(2026, 10, 25, 23, 55), local(2026, 10, 26, 0, 5))).toBe(false)
  })
})
