import type { GradedListing } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { ListingCard } from './ListingCard'

const COLUMNS_CLASS = {
  wide: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  browse: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
} as const

interface ListingGridProps {
  listings: readonly GradedListing[]
  columns?: keyof typeof COLUMNS_CLASS
}

export function ListingGrid({ listings, columns = 'wide' }: ListingGridProps) {
  const anyHasPhoto = listings.some((listing) => listing.images.length > 0)

  return (
    <ul className={cn('grid gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10', COLUMNS_CLASS[columns])}>
      {listings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          reservePhotoSpace={anyHasPhoto}
        />
      ))}
    </ul>
  )
}
