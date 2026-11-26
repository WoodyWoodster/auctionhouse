import type { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'
import { useId } from 'react'
import { AmountList } from '#/components/marketplace/AmountList'
import {
  SELLER_FEE_PERCENT,
  STANDARD_SELLER_FEE,
} from '#/lib/marketplace/seller-fee'
import { cn } from '#/lib/utils'
import { estimatePayout } from './listing-payout'

interface PayoutBreakdownProps {
  itemMinorUnits: number | null
  shippingMinorUnits: number | null
  currency: Currency
  className?: string
}

export function feeRuleSentence(currency: Currency): string {
  return `The Krimsy fee is ${SELLER_FEE_PERCENT}% of the item price plus shipping, with a ${formatMoney(STANDARD_SELLER_FEE.minimumMinorUnits, currency)} minimum. There is no listing fee.`
}

export function PayoutBreakdown({
  itemMinorUnits,
  shippingMinorUnits,
  currency,
  className,
}: PayoutBreakdownProps) {
  const headingId = useId()
  const estimate =
    itemMinorUnits === null || itemMinorUnits === 0 || shippingMinorUnits === null
      ? null
      : estimatePayout(itemMinorUnits, shippingMinorUnits)

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className={cn('rounded-lg border bg-surface p-4', className)}
    >
      <p id={headingId} className="text-sm font-medium">
        What you receive when it sells
      </p>
      {estimate === null ? (
        <p className="mt-1 text-sm text-muted-foreground">
          Enter a price and shipping to see the fee and your payout.
        </p>
      ) : (
        <AmountList
          currency={currency}
          className="mt-3 max-w-none"
          rows={[
            { label: 'Item price', minorUnits: estimate.itemMinorUnits },
            {
              label: 'Shipping, paid by the buyer',
              minorUnits: estimate.shippingMinorUnits,
            },
            {
              label: estimate.isMinimumFee
                ? 'Krimsy fee (minimum)'
                : `Krimsy fee (${SELLER_FEE_PERCENT}% of ${formatMoney(estimate.saleMinorUnits, currency)})`,
              minorUnits: -estimate.feeMinorUnits,
            },
            {
              label: 'You receive',
              minorUnits: estimate.payoutMinorUnits,
              isTotal: true,
            },
          ]}
        />
      )}
      <p className="mt-3 type-small text-muted-foreground">
        {feeRuleSentence(currency)}
        {estimate === null ? null : ' Worked out for one item sold on its own.'}
      </p>
    </div>
  )
}
