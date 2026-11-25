import type { PostalAddress } from './types'

const LOCALE = 'en-US'

const countryNames = new Intl.DisplayNames([LOCALE], { type: 'region' })

function countryName(code: string): string {
  try {
    return countryNames.of(code.toUpperCase()) ?? code
  } catch {
    return code
  }
}

function localityLine(address: PostalAddress): string {
  const region = [address.state, address.postalCode]
    .filter((part) => part !== null && part !== '')
    .join(' ')
  return region === '' ? address.city : `${address.city}, ${region}`
}

export function addressLines(address: PostalAddress): string[] {
  return [
    address.name,
    address.line1,
    ...(address.line2 === null || address.line2 === '' ? [] : [address.line2]),
    localityLine(address),
    countryName(address.country),
  ]
}
