import type { Visitor } from '@auctionhouse/api-client'
import { GlobeIcon } from 'lucide-react'
import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

const LOCALE = 'en'
const REGION_TYPE = 'region'

function countryName(code: string): string {
  try {
    return new Intl.DisplayNames([LOCALE], { type: REGION_TYPE }).of(code) ?? code
  } catch {
    return code
  }
}

function listCountries(codes: readonly string[]): string {
  return new Intl.ListFormat(LOCALE, { type: 'disjunction' }).format(
    codes.map(countryName),
  )
}

export function RegionNotice({ visitor }: { visitor: Visitor | null }) {
  if (
    visitor === null ||
    visitor.country === null ||
    visitor.servedByRegion ||
    visitor.shipToCountries.length === 0
  ) {
    return null
  }

  return (
    <aside
      aria-label="Where Krimsy ships"
      className="border-b bg-secondary text-secondary-foreground"
    >
      <p className={cn(CONTAINER_CLASS, 'flex items-start gap-2 py-2.5 text-sm')}>
        <GlobeIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          It looks like you are in {countryName(visitor.country)}. For now,
          sellers on Krimsy ship only to addresses in{' '}
          {listCountries(visitor.shipToCountries)}.
        </span>
      </p>
    </aside>
  )
}
