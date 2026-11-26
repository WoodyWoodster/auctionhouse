import type { GradedListing, ImageLayout } from '@auctionhouse/api-client'
import {
  IMAGE_PRIORITY,
  type ImagePriority,
  PHOTO_LAYOUT,
} from '#/lib/marketplace/photo-display'
import { cn } from '#/lib/utils'
import { ListingCard } from './ListingCard'

const COLUMNS_CLASS = {
  wide: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
  browse: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4',
} as const
type Columns = keyof typeof COLUMNS_CLASS

const CARD_PHOTO_LAYOUT: Record<Columns, ImageLayout> = {
  wide: PHOTO_LAYOUT.card,
  browse: PHOTO_LAYOUT.cardBesideFilters,
}

const WIDEST_ROW: Record<Columns, number> = { wide: 5, browse: 4 }

export const GRID_PLACE = { top: 'top', below: 'below' } as const
type GridPlace = (typeof GRID_PLACE)[keyof typeof GRID_PLACE]

function photoPriority(
  place: GridPlace,
  columns: Columns,
  index: number,
): ImagePriority {
  if (place === GRID_PLACE.below || index >= WIDEST_ROW[columns]) {
    return IMAGE_PRIORITY.lazy
  }
  return index === 0 ? IMAGE_PRIORITY.high : IMAGE_PRIORITY.eager
}

interface ListingGridProps {
  listings: readonly GradedListing[]
  columns?: Columns
  place?: GridPlace
}

export function ListingGrid({
  listings,
  columns = 'wide',
  place = GRID_PLACE.below,
}: ListingGridProps) {
  return (
    <ul
      className={cn(
        'grid gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8',
        COLUMNS_CLASS[columns],
      )}
    >
      {listings.map((listing, index) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          photoLayout={CARD_PHOTO_LAYOUT[columns]}
          photoPriority={photoPriority(place, columns, index)}
        />
      ))}
    </ul>
  )
}
