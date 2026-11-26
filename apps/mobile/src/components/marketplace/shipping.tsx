import { formatMoney } from '@auctionhouse/api-client'
import type { Currency } from '@auctionhouse/domain'
import { AppText, type TextVariant } from '@/components/ui/app-text'

const FREE_SHIPPING = 'Free shipping'

interface ShippingCost {
  shippingMinorUnits: number
  currency: Currency
}

export function shippingLabel({ shippingMinorUnits, currency }: ShippingCost): string {
  return shippingMinorUnits === 0
    ? FREE_SHIPPING
    : `+ ${formatMoney(shippingMinorUnits, currency)} shipping`
}

interface ShippingTextProps extends ShippingCost {
  variant?: TextVariant
}

export function ShippingText({ variant = 'small', ...cost }: ShippingTextProps) {
  const isFree = cost.shippingMinorUnits === 0
  return (
    <AppText
      variant={variant}
      tone={isFree ? 'primary' : 'muted'}
      weight={isFree ? 'semibold' : 'regular'}
      tabular
      numberOfLines={1}
    >
      {shippingLabel(cost)}
    </AppText>
  )
}
