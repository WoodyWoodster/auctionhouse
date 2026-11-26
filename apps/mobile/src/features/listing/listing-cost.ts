import { formatMoney, type ListingSummary } from '@auctionhouse/api-client'

type Cost = Pick<
  ListingSummary,
  'priceMinorUnits' | 'shippingMinorUnits' | 'currency'
>

export function hasShippingCost(listing: Cost): boolean {
  return listing.shippingMinorUnits > 0
}

export function totalLabel(listing: Cost): string {
  const total = listing.priceMinorUnits + listing.shippingMinorUnits
  return `${formatMoney(total, listing.currency)} total`
}
