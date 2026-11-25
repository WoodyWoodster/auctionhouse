import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'

const SIZE_CLASS = {
  default: 'text-lg',
  medium: 'text-2xl',
  large: 'text-4xl',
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
    <span
      className={cn(
        'leading-none font-bold tracking-tight tabular-nums',
        SIZE_CLASS[size],
      )}
    >
      {formatMoney(minorUnits, currency)}
    </span>
  )
}
