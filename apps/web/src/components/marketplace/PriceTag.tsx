import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'

interface PriceTagProps {
  minorUnits: number
  currency: Currency
  size?: 'default' | 'large'
}

export function PriceTag({
  minorUnits,
  currency,
  size = 'default',
}: PriceTagProps) {
  return (
    <span
      className={cn(
        'lot-tag relative inline-flex w-fit items-center bg-tag pr-4 pl-11 font-display font-bold text-tag-foreground tabular-nums',
        size === 'large' ? 'h-14 text-3xl' : 'h-10 text-lg',
      )}
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-5 size-2 -translate-y-1/2 rounded-full bg-background"
      />
      {formatMoney(minorUnits, currency)}
    </span>
  )
}
