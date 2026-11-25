const LOCALE = 'en-US'
const TIME_ZONE = 'UTC'

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  dateStyle: 'medium',
  timeZone: TIME_ZONE,
})

export function formatDate(isoTimestamp: string): string {
  return dateFormatter.format(new Date(isoTimestamp))
}
