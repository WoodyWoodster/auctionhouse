import { SECTION_TITLE_CLASS } from '#/lib/layout'
import { SELL_ANCHOR } from '#/lib/marketplace/seller-setup'
import type { GradedSellerListing } from '@auctionhouse/api-client'
import { SellerListingRow } from './SellerListingRow'

function countLabel(count: number): string {
  return count === 1 ? '1 listing' : `${count} listings`
}

export function SellerListings({
  listings,
}: {
  listings: readonly GradedSellerListing[]
}) {
  return (
    <section
      id={SELL_ANCHOR.listings}
      aria-labelledby="your-listings-heading"
      className="scroll-mt-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="your-listings-heading" className={SECTION_TITLE_CLASS}>
          Your listings
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {countLabel(listings.length)}
        </p>
      </div>
      <ul className="mt-4 flex flex-col gap-4">
        {listings.map((listing) => (
          <SellerListingRow key={listing.id} listing={listing} />
        ))}
      </ul>
    </section>
  )
}
