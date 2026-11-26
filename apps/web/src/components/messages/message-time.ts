import { formatDate, formatDateTime } from '@auctionhouse/api-client'
import type { ViewerTimeZone } from './viewer-time-zone'

const LOCALE = 'en-US'
const DAY_KEY_LOCALE = 'en-CA'
const SERVER_TIME_ZONE = 'UTC'
const GROUP_WINDOW_MS = 5 * 60_000
const DAY_MS = 24 * 60 * 60_000
const YEAR_LENGTH = 4
const TODAY = 'Today'
const YESTERDAY = 'Yesterday'

interface Formatters {
  time: Intl.DateTimeFormat
  day: Intl.DateTimeFormat
  dayWithYear: Intl.DateTimeFormat
  dayKey: Intl.DateTimeFormat
  full: Intl.DateTimeFormat
}

const formattersByZone = new Map<string, Formatters>()

function formattersFor(timeZone: string): Formatters {
  const cached = formattersByZone.get(timeZone)
  if (cached !== undefined) {
    return cached
  }
  const formatters: Formatters = {
    time: new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short', timeZone }),
    day: new Intl.DateTimeFormat(LOCALE, {
      month: 'short',
      day: 'numeric',
      timeZone,
    }),
    dayWithYear: new Intl.DateTimeFormat(LOCALE, {
      dateStyle: 'medium',
      timeZone,
    }),
    dayKey: new Intl.DateTimeFormat(DAY_KEY_LOCALE, {
      dateStyle: 'short',
      timeZone,
    }),
    full: new Intl.DateTimeFormat(LOCALE, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone,
    }),
  }
  formattersByZone.set(timeZone, formatters)
  return formatters
}

function dayKey(date: Date, timeZone: string): string {
  return formattersFor(timeZone).dayKey.format(date)
}

function formatDay(date: Date, timeZone: string, now: Date): string {
  const formatters = formattersFor(timeZone)
  const isThisYear =
    dayKey(date, timeZone).slice(0, YEAR_LENGTH) ===
    dayKey(now, timeZone).slice(0, YEAR_LENGTH)
  return isThisYear
    ? formatters.day.format(date)
    : formatters.dayWithYear.format(date)
}

export function formatMessageTime(
  isoTimestamp: string,
  timeZone: ViewerTimeZone,
): string {
  const date = new Date(isoTimestamp)
  return timeZone === null
    ? `${formattersFor(SERVER_TIME_ZONE).time.format(date)} ${SERVER_TIME_ZONE}`
    : formattersFor(timeZone).time.format(date)
}

export function formatFullTime(
  isoTimestamp: string,
  timeZone: ViewerTimeZone,
): string {
  return timeZone === null
    ? formatDateTime(isoTimestamp)
    : formattersFor(timeZone).full.format(new Date(isoTimestamp))
}

export function formatMessageDay(
  isoTimestamp: string,
  timeZone: ViewerTimeZone,
): string {
  if (timeZone === null) {
    return formatDate(isoTimestamp)
  }
  const date = new Date(isoTimestamp)
  const now = new Date()
  const key = dayKey(date, timeZone)
  if (key === dayKey(now, timeZone)) {
    return TODAY
  }
  if (key === dayKey(new Date(now.getTime() - DAY_MS), timeZone)) {
    return YESTERDAY
  }
  return formatDay(date, timeZone, now)
}

export function formatInboxTime(
  isoTimestamp: string,
  timeZone: ViewerTimeZone,
): string {
  if (timeZone === null) {
    return formatDate(isoTimestamp)
  }
  const date = new Date(isoTimestamp)
  const now = new Date()
  return dayKey(date, timeZone) === dayKey(now, timeZone)
    ? formattersFor(timeZone).time.format(date)
    : formatDay(date, timeZone, now)
}

export function isSameDay(
  first: string,
  second: string,
  timeZone: ViewerTimeZone,
): boolean {
  const zone = timeZone ?? SERVER_TIME_ZONE
  return dayKey(new Date(first), zone) === dayKey(new Date(second), zone)
}

export function isWithinGroupWindow(earlier: string, later: string): boolean {
  return (
    new Date(later).getTime() - new Date(earlier).getTime() <= GROUP_WINDOW_MS
  )
}
