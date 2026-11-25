import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'

export interface AmountRow {
  label: string
  minorUnits: number
  isTotal?: boolean
}

interface AmountListProps {
  rows: readonly AmountRow[]
  currency: Currency
  className?: string
}

export function AmountList({ rows, currency, className }: AmountListProps) {
  return (
    <dl
      className={cn(
        'grid max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 text-[0.9375rem]',
        className,
      )}
    >
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            'col-span-2 grid grid-cols-subgrid',
            row.isTotal === true && 'mt-1.5 border-t pt-3 text-lg font-bold',
          )}
        >
          <dt className={cn(row.isTotal !== true && 'text-muted-foreground')}>
            {row.label}
          </dt>
          <dd className="text-right tabular-nums">
            {formatMoney(row.minorUnits, currency)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
