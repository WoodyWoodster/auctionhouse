import type { SellerListing } from '#/lib/marketplace/types'
import { SellerListingRow } from './SellerListingRow'

export function SellerListings({ listings }: { listings: readonly SellerListing[] }) {
  return (
    <section aria-labelledby="your-listings-heading">
      <h2
        id="your-listings-heading"
        className="font-display text-2xl font-bold tracking-tight"
      >
        Your listings
      </h2>
      {listings.length === 0 ? (
        <p className="mt-3 text-muted-foreground">
          You have no listings yet. Add your first one below.
        </p>
      ) : (
        <ul className="mt-2 divide-y border-b">
          {listings.map((listing) => (
            <SellerListingRow key={listing.id} listing={listing} />
          ))}
        </ul>
      )}
    </section>
  )
}
