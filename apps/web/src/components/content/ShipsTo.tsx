import { SITE } from '#/lib/site'
import { useShell } from '#/lib/use-shell'

const LOCALE = 'en'

function countryName(code: string): string {
  try {
    return new Intl.DisplayNames([LOCALE], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

function listCountries(codes: readonly string[]): string {
  return new Intl.ListFormat(LOCALE, { type: 'conjunction' }).format(
    codes.map(countryName),
  )
}

export function ShipsTo() {
  const countries = useShell().visitor?.shipToCountries ?? []

  if (countries.length === 0) {
    return null
  }

  return (
    <p>
      Sellers on {SITE.name} currently ship to: {listCountries(countries)}.
    </p>
  )
}
