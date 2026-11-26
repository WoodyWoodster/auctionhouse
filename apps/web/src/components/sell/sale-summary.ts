import type { Sale, SellerListing } from '@auctionhouse/api-client'
import { ListingStatus, SubOrderStatus } from '@auctionhouse/domain'

const AWAITING_PAYOUT: readonly SubOrderStatus[] = [
  SubOrderStatus.Paid,
  SubOrderStatus.Shipped,
  SubOrderStatus.Delivered,
  SubOrderStatus.PayingOut,
]

export interface SellerSummary {
  onSale: number
  drafts: number
  toShip: number
  awaitingPayoutMinorUnits: number
}

export function awaitsShipping(sale: Sale): boolean {
  return sale.subOrder.status === SubOrderStatus.Paid
}

export function summariseSelling(
  listings: readonly SellerListing[],
  sales: readonly Sale[],
): SellerSummary {
  return {
    onSale: listings.filter((listing) => listing.status === ListingStatus.Active)
      .length,
    drafts: listings.filter((listing) => listing.status === ListingStatus.Draft)
      .length,
    toShip: sales.filter(awaitsShipping).length,
    awaitingPayoutMinorUnits: sales
      .filter((sale) => AWAITING_PAYOUT.includes(sale.subOrder.status))
      .reduce((sum, sale) => sum + sale.subOrder.sellerTransferMinorUnits, 0),
  }
}
