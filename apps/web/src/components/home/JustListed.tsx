import { Link } from '@tanstack/react-router'
import { ArrowRightIcon } from 'lucide-react'
import type { GradedListing } from '@auctionhouse/api-client'
import { ListingsEmptyState } from '#/components/site/ListingsEmptyState'
import { ROUTES } from '#/lib/site'
import { ListingRows } from './ListingRows'
import { SEE_ALL_LINK_CLASS, SectionHeader } from './SectionHeader'

const HEADING_ID = 'just-listed-heading'

export function JustListed({
  listings,
}: {
  listings: readonly GradedListing[]
}) {
  return (
    <section aria-labelledby={HEADING_ID}>
      <SectionHeader id={HEADING_ID} title="Just listed">
        {listings.length === 0 ? null : (
          <Link to={ROUTES.search} className={SEE_ALL_LINK_CLASS}>
            See all listings
            <ArrowRightIcon aria-hidden="true" className="size-4" />
          </Link>
        )}
      </SectionHeader>
      {listings.length === 0 ? (
        <ListingsEmptyState />
      ) : (
        <ListingRows listings={listings} rows="justListed" />
      )}
    </section>
  )
}
