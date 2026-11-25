import type { GradedListing } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { ListingCard } from './ListingCard'

const COLUMNS_CLASS = {
  wide: 'sm:grid-cols-2 lg:grid-cols-3',
  browse: 'sm:grid-cols-2 xl:grid-cols-3',
} as const

interface ListingGridProps {
  listings: readonly GradedListing[]
  columns?: keyof typeof COLUMNS_CLASS
}

export function ListingGrid({ listings, columns = 'wide' }: ListingGridProps) {
  const anyHasPhoto = listings.some((listing) => listing.images.length > 0)

  return (
    <ul className={cn('grid gap-4', COLUMNS_CLASS[columns])}>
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
