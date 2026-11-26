import type { Sale, SellerListing } from '@auctionhouse/api-client'
import { ListingStatus, SubOrderStatus } from '@auctionhouse/domain'

const SEPARATOR = ' · '
const NO_LISTINGS = 'No listings yet'
const NO_SALES = 'No sales yet'
const NOTHING_TO_SHIP = 'nothing to ship'

function countBy<Item>(items: readonly Item[], matches: (item: Item) => boolean) {
  return items.filter(matches).length
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

export function listingsSummary(listings: readonly SellerListing[]): string {
  if (listings.length === 0) {
    return NO_LISTINGS
  }
  const count = (status: ListingStatus) =>
    countBy(listings, (listing) => listing.status === status)
  const drafts = count(ListingStatus.Draft)
  const parts = [
    { count: count(ListingStatus.Active), label: 'on sale' },
    { count: drafts, label: drafts === 1 ? 'draft' : 'drafts' },
    { count: count(ListingStatus.Sold), label: 'sold' },
    { count: count(ListingStatus.Removed), label: 'removed' },
  ]
  return parts
    .filter((part) => part.count > 0)
    .map((part) => `${part.count} ${part.label}`)
    .join(SEPARATOR)
}

export function awaitsShipping(sale: Sale): boolean {
  return sale.subOrder.status === SubOrderStatus.Paid
}

export function salesSummary(sales: readonly Sale[]): string {
  if (sales.length === 0) {
    return NO_SALES
  }
  const toShip = countBy(sales, awaitsShipping)
  const onHold = countBy(
    sales,
    (sale) => sale.subOrder.status === SubOrderStatus.ProblemReported,
  )
  return [
    plural(sales.length, 'sale', 'sales'),
    toShip === 0 ? NOTHING_TO_SHIP : `${toShip} to ship`,
    ...(onHold === 0 ? [] : [`${onHold} on hold`]),
  ].join(SEPARATOR)
}
