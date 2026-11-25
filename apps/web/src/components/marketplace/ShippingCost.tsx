import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'

interface ShippingCostProps {
  minorUnits: number
  currency: Currency
  prefixed?: boolean
}

export function ShippingCost({
  minorUnits,
  currency,
  prefixed = false,
}: ShippingCostProps) {
  if (minorUnits === 0) {
    return 'Free shipping'
  }
  const cost = `${formatMoney(minorUnits, currency)} shipping`
  return prefixed ? `+ ${cost}` : cost
}
