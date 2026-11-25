import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'

interface ShippingCostProps {
  minorUnits: number
  currency: Currency
}

export function ShippingCost({ minorUnits, currency }: ShippingCostProps) {
  return minorUnits === 0
    ? 'Free shipping'
    : `${formatMoney(minorUnits, currency)} shipping`
}
