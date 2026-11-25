import type { Listing } from '#/lib/marketplace/types'
import { ListingCard } from './ListingCard'

export function ListingGrid({ listings }: { listings: readonly Listing[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </ul>
  )
}
