import type { Currency } from '@auctionhouse/domain'

const LOCALE = 'en-US'
const DECIMAL_BASE = 10
const DOLLAR_FRACTION_DIGITS = 2
const MINOR_UNITS_PER_DOLLAR = DECIMAL_BASE ** DOLLAR_FRACTION_DIGITS
const DOLLAR_PATTERN = /^\$?(\d+)(?:\.(\d{1,2}))?$/

const formatters = new Map<Currency, Intl.NumberFormat>()

function formatterFor(currency: Currency): Intl.NumberFormat {
  const existing = formatters.get(currency)
  if (existing !== undefined) {
    return existing
  }
  const created = new Intl.NumberFormat(LOCALE, { style: 'currency', currency })
  formatters.set(currency, created)
  return created
}

export function formatMoney(minorUnits: number, currency: Currency): string {
  const formatter = formatterFor(currency)
  const fractionDigits = formatter.resolvedOptions().maximumFractionDigits ?? 0
  return formatter.format(minorUnits / DECIMAL_BASE ** fractionDigits)
}

export function toDecimalAmount(minorUnits: number, currency: Currency): string {
  const fractionDigits =
    formatterFor(currency).resolvedOptions().maximumFractionDigits ?? 0
  return (minorUnits / DECIMAL_BASE ** fractionDigits).toFixed(fractionDigits)
}

export function parseDollars(input: string): number | null {
  const match = DOLLAR_PATTERN.exec(input.trim())
  if (match === null) {
    return null
  }
  const [, dollars = '', cents = ''] = match
  const minorUnits =
    Number(dollars) * MINOR_UNITS_PER_DOLLAR +
    Number(cents.padEnd(DOLLAR_FRACTION_DIGITS, '0'))
  return Number.isSafeInteger(minorUnits) ? minorUnits : null
}
