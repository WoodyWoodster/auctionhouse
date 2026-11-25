const LOCALE = 'en-US'
const TIME_ZONE = 'UTC'

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'medium',
  timeZone: TIME_ZONE,
})

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: TIME_ZONE,
})

export function formatDateTime(isoTimestamp: string): string {
  return `${dateTimeFormatter.format(new Date(isoTimestamp))} ${TIME_ZONE}`
}

export function formatDate(isoTimestamp: string): string {
  return dateFormatter.format(new Date(isoTimestamp))
}
