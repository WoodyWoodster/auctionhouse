import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '#/lib/money'

interface ShippingCostProps {
  minorUnits: number
  currency: Currency
}

export function ShippingCost({ minorUnits, currency }: ShippingCostProps) {
  return minorUnits === 0
    ? 'Free shipping'
    : `${formatMoney(minorUnits, currency)} shipping`
}
