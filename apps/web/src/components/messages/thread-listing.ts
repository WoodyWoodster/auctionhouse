import type { Currency, ListingStatus } from '@auctionhouse/domain'

export interface ThreadListing {
  priceMinorUnits: number
  currency: Currency
  status: ListingStatus
  imageUrl: string | null
}
