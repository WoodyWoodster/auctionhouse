import { formatMoney } from '@auctionhouse/api-client'
import { estimatePayout } from '#/components/sell/listing-payout'
import { PANEL_CLASS } from '#/lib/layout'
import { SITE } from '#/lib/site'
import { cn } from '#/lib/utils'
import { FEE_CURRENCY } from './competitor-fees'
import { SaleExampleFields } from './SaleExampleFields'
import { SELLER_TERMS } from './seller-terms'
import type { SaleExampleState } from './use-sale-example'

const HEADING_ID = 'earnings-calculator-heading'
const NO_AMOUNT = '—'
const ROW_CLASS = 'flex items-baseline justify-between gap-6'

export function EarningsCalculator({ example }: { example: SaleExampleState }) {
  const estimate =
    example.sale === null
      ? null
      : estimatePayout(
          example.sale.itemMinorUnits,
          example.sale.shippingMinorUnits,
        )
  const money = (minorUnits: number | undefined) =>
    minorUnits === undefined ? NO_AMOUNT : formatMoney(minorUnits, FEE_CURRENCY)

  return (
    <section
      aria-labelledby={HEADING_ID}
      className={cn(PANEL_CLASS, 'flex flex-col gap-5 p-5 sm:p-6')}
    >
      <h2 id={HEADING_ID} className="type-title-sm">
        What you get from a sale
      </h2>
      <SaleExampleFields
        example={example}
        legend="The sale to work out"
      />
      <dl aria-live="polite" className="flex flex-col gap-2 border-t pt-5">
        <div className={ROW_CLASS}>
          <dt className="text-muted-foreground">Buyer pays</dt>
          <dd className="tabular-nums">{money(estimate?.saleMinorUnits)}</dd>
        </div>
        <div className={ROW_CLASS}>
          <dt className="text-muted-foreground">
            {SITE.name} fee
            {estimate?.isMinimumFee === true
              ? ' (minimum)'
              : ` (${SELLER_TERMS.feePercent})`}
          </dt>
          <dd className="tabular-nums">
            {estimate === null
              ? NO_AMOUNT
              : formatMoney(-estimate.feeMinorUnits, FEE_CURRENCY)}
          </dd>
        </div>
        <div className={cn(ROW_CLASS, 'mt-2 border-t pt-4')}>
          <dt className="type-title-sm">You get</dt>
          <dd className="type-price-lg">{money(estimate?.payoutMinorUnits)}</dd>
        </div>
      </dl>
      <p className="type-small text-muted-foreground">
        {estimate === null
          ? 'Enter an item price and a shipping price in US dollars, like 24 or 24.50.'
          : `The fee is ${SELLER_TERMS.feePercent} of the item plus shipping, with a ${SELLER_TERMS.feeMinimum} minimum per order. Nothing else is taken from the sale.`}
      </p>
    </section>
  )
}
