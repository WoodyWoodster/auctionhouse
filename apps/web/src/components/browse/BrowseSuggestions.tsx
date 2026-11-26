import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { GRID_PLACE, ListingGrid } from '#/components/listings/ListingGrid'
import type { GradedListing } from '@auctionhouse/api-client'
import { SECTION_TITLE_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

interface BrowseSuggestionsProps {
  listings: readonly GradedListing[]
}

export function BrowseSuggestions({ listings }: BrowseSuggestionsProps) {
  const headingId = useId()

  if (listings.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId}>
      <div className="mb-4 flex items-baseline justify-between gap-x-6">
        <h2 id={headingId} className={SECTION_TITLE_CLASS}>
          Newest listings
        </h2>
        <Link to={ROUTES.search} className={cn(TEXT_LINK_CLASS, 'type-ui')}>
          See all
        </Link>
      </div>
      <div className="max-sm:[&_li:nth-child(n+7)]:hidden xl:[&_li:nth-child(n+11)]:hidden">
        <ListingGrid
          listings={listings}
          columns="wide"
          place={GRID_PLACE.top}
        />
      </div>
    </section>
  )
}
