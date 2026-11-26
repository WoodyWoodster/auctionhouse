import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'
import type { OrderLine } from '@auctionhouse/api-client'

interface PackageItemsProps {
  lines: readonly OrderLine[]
  currency: Currency
}

export function PackageItems({ lines, currency }: PackageItemsProps) {
  return (
    <ul className="flex flex-col gap-2">
      {lines.map((line) => (
        <li
          key={line.id}
          className="flex items-baseline justify-between gap-6"
        >
          <span className="min-w-0 type-ui font-medium text-pretty">
            {line.title}
            {line.quantity > 1 ? (
              <span className="font-normal text-muted-foreground tabular-nums">
                {' '}
                × {line.quantity}
              </span>
            ) : null}
          </span>
          <span className="shrink-0 type-price">
            {formatMoney(line.unitPriceMinorUnits * line.quantity, currency)}
          </span>
        </li>
      ))}
    </ul>
  )
}

interface PackageTotalsProps {
  itemsMinorUnits: number
  shippingMinorUnits: number
  currency: Currency
}

export function PackageTotals({
  itemsMinorUnits,
  shippingMinorUnits,
  currency,
}: PackageTotalsProps) {
  return (
    <dl className="flex flex-wrap justify-between gap-x-6 gap-y-1 type-small text-muted-foreground">
      <div className="flex gap-2">
        <dt>Shipping</dt>
        <dd className="text-foreground tabular-nums">
          {formatMoney(shippingMinorUnits, currency)}
        </dd>
      </div>
      <div className="flex gap-2">
        <dt>Package total</dt>
        <dd className="font-semibold text-foreground tabular-nums">
          {formatMoney(itemsMinorUnits + shippingMinorUnits, currency)}
        </dd>
      </div>
    </dl>
  )
}
