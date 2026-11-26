const LOCALE = 'en-US'
const DAY_MS = 24 * 60 * 60_000
const TODAY = 'Today'
const YESTERDAY = 'Yesterday'

const timeFormatter = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short' })
const dayFormatter = new Intl.DateTimeFormat(LOCALE, {
  month: 'short',
  day: 'numeric',
})
const dayWithYearFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'medium',
})
const fullFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

function daysBefore(date: Date, now: Date): number {
  return Math.round((startOfDay(now) - startOfDay(date)) / DAY_MS)
}

function formatDay(date: Date, now: Date): string {
  return date.getFullYear() === now.getFullYear()
    ? dayFormatter.format(date)
    : dayWithYearFormatter.format(date)
}

export function isSameDay(first: string, second: string): boolean {
  return startOfDay(new Date(first)) === startOfDay(new Date(second))
}

export function formatMessageTime(isoTimestamp: string): string {
  return timeFormatter.format(new Date(isoTimestamp))
}

export function formatFullTime(isoTimestamp: string): string {
  return fullFormatter.format(new Date(isoTimestamp))
}

export function formatMessageDay(isoTimestamp: string, now = new Date()): string {
  const date = new Date(isoTimestamp)
  const age = daysBefore(date, now)
  if (age === 0) {
    return TODAY
  }
  return age === 1 ? YESTERDAY : formatDay(date, now)
}

export function formatInboxTime(isoTimestamp: string, now = new Date()): string {
  const date = new Date(isoTimestamp)
  return daysBefore(date, now) === 0
    ? timeFormatter.format(date)
    : formatDay(date, now)
}
