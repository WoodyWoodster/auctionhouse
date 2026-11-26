import type { ListingImage } from '@auctionhouse/api-client'
import type { Currency, ListingStatus } from '@auctionhouse/domain'

export interface ThreadListing {
  priceMinorUnits: number
  currency: Currency
  status: ListingStatus
  image: ListingImage | null
}
