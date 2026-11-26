import { ListingStatus } from '@auctionhouse/domain'
import type { GradedSellerListing } from '@auctionhouse/api-client'
import { PANEL_CLASS, SECTION_TITLE_CLASS } from '#/lib/layout'
import { SELL_ANCHOR } from '#/lib/marketplace/seller-setup'
import { cn } from '#/lib/utils'
import { SellerListingRow } from './SellerListingRow'
import {
  LISTING_TABLE_GRID_CLASS,
  LISTING_TABLE_ROW_CLASS,
  LISTING_TABLE_START_PADDING_CLASS,
} from './seller-listing-grid'

function countLabel(count: number): string {
  return count === 1 ? '1 listing' : `${count} listings`
}

function summaryFor(listings: readonly GradedSellerListing[]): string {
  const drafts = listings.filter(
    (listing) => listing.status === ListingStatus.Draft,
  ).length
  const total = countLabel(listings.length)
  if (drafts === 0) {
    return total
  }
  return drafts === 1
    ? `${total}, 1 draft only you can see`
    : `${total}, ${drafts} drafts only you can see`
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
      className="@container scroll-mt-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="your-listings-heading" className={SECTION_TITLE_CLASS}>
          Your listings
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {summaryFor(listings)}
        </p>
      </div>
      <div
        className={cn(
          PANEL_CLASS,
          LISTING_TABLE_GRID_CLASS,
          'mt-4 overflow-hidden',
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            LISTING_TABLE_ROW_CLASS,
            'hidden border-b bg-surface py-2 type-caption text-muted-foreground @2xl:grid',
          )}
        >
          <span className={cn(LISTING_TABLE_START_PADDING_CLASS, 'col-span-2')}>
            Listing
          </span>
          <span className="text-right">Price</span>
          <span className="text-right">Stock</span>
          <span>Status</span>
        </div>
        <ul className={cn(LISTING_TABLE_ROW_CLASS, 'divide-y')}>
          {listings.map((listing) => (
            <SellerListingRow key={listing.id} listing={listing} />
          ))}
        </ul>
      </div>
    </section>
  )
}
