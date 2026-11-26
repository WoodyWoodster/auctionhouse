import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'

const SIZE_CLASS = {
  default: 'type-price',
  medium: 'type-price-md',
  large: 'type-price-lg',
} as const

interface PriceTagProps {
  minorUnits: number
  currency: Currency
  size?: keyof typeof SIZE_CLASS
}

export function PriceTag({
  minorUnits,
  currency,
  size = 'default',
}: PriceTagProps) {
  return (
    <span className={cn('text-foreground', SIZE_CLASS[size])}>
      {formatMoney(minorUnits, currency)}
    </span>
  )
}
