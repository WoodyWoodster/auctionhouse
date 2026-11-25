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
}

export function AmountList({ rows, currency }: AmountListProps) {
  return (
    <dl className="grid max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm">
      {rows.map((row) => (
        <div
          key={row.label}
          className={cn(
            'col-span-2 grid grid-cols-subgrid',
            row.isTotal === true && 'mt-1 border-t pt-2 text-base font-bold',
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
