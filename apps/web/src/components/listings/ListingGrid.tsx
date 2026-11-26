import type { GradedListing } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { ListingCard } from './ListingCard'

const COLUMNS_CLASS = {
  wide: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
  browse: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4',
} as const

interface ListingGridProps {
  listings: readonly GradedListing[]
  columns?: keyof typeof COLUMNS_CLASS
}

export function ListingGrid({ listings, columns = 'wide' }: ListingGridProps) {
  return (
    <ul
      className={cn(
        'grid gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8',
        COLUMNS_CLASS[columns],
      )}
    >
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </ul>
  )
}
