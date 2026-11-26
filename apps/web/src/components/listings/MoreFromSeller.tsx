import { Link } from '@tanstack/react-router'
import type { GradedListing, Shop } from '@auctionhouse/api-client'
import { SECTION_TITLE_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { PHOTO_LAYOUT } from '#/lib/marketplace/photo-display'
import { cn } from '#/lib/utils'
import { ListingCard } from './ListingCard'
import { QUIET_ACTION_CLASS } from './quiet-action'

const HEADING_ID = 'more-from-seller-heading'

interface MoreFromSellerProps {
  shop: Shop
  listings: readonly GradedListing[]
}

export function MoreFromSeller({ shop, listings }: MoreFromSellerProps) {
  if (listings.length === 0) {
    return null
  }

  return (
    <section
      aria-labelledby={HEADING_ID}
      className="mt-10 border-t pt-8 sm:mt-12 sm:pt-10"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id={HEADING_ID} className={SECTION_TITLE_CLASS}>
          More from {shop.displayName}
        </h2>
        <Link
          to={ROUTES.shop}
          params={{ id: shop.id }}
          className={cn(QUIET_ACTION_CLASS, 'shrink-0')}
        >
          Visit shop
        </Link>
      </div>
      <ul className="scrollbar-none -mx-4 mt-2 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 py-1 *:w-40 *:shrink-0 *:snap-start sm:-mx-6 sm:scroll-px-6 sm:gap-5 sm:px-6 sm:*:w-48 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:p-0 lg:*:w-auto lg:*:nth-[n+6]:hidden">
        {listings.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            photoLayout={PHOTO_LAYOUT.cardRail}
          />
        ))}
      </ul>
    </section>
  )
}
