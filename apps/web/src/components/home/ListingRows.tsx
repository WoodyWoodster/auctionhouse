import type { GradedListing } from '@auctionhouse/api-client'
import { ListingGrid } from '#/components/listings/ListingGrid'

// ListingGrid's wide layout is 2, 3, 4 then 5 columns. Each rule hides the
// cards that would leave a part-filled last row at one of those widths.
const WHOLE_ROWS_CLASS = {
  justListed:
    'max-sm:[&_li:nth-child(n+9)]:hidden lg:max-xl:[&_li:nth-child(9)]:hidden max-xl:[&_li:nth-child(10)]:hidden',
  shelf:
    'sm:max-lg:[&_li:nth-child(4)]:hidden max-xl:[&_li:nth-child(5)]:hidden',
} as const

interface ListingRowsProps {
  listings: readonly GradedListing[]
  rows: keyof typeof WHOLE_ROWS_CLASS
}

export function ListingRows({ listings, rows }: ListingRowsProps) {
  return (
    <div className={WHOLE_ROWS_CLASS[rows]}>
      <ListingGrid listings={listings} />
    </div>
  )
}
