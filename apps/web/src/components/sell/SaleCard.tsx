import {
  SALE_STATUS_LABEL,
  type Sale,
  describeSalePayout,
  formatDate,
  saleHold,
} from '@auctionhouse/api-client'
import { Currency, SubOrderStatus } from '@auctionhouse/domain'
import { AmountList } from '#/components/marketplace/AmountList'
import { HoldNotice } from '#/components/marketplace/HoldNotice'
import { LineItems } from '#/components/marketplace/LineItems'
import { PostalAddress } from '#/components/marketplace/PostalAddress'
import {
  STATUS_TONE,
  StatusBadge,
  type StatusTone,
} from '#/components/marketplace/StatusBadge'
import { PANEL_CLASS } from '#/lib/layout'
import { SITE } from '#/lib/site'
import { cn } from '#/lib/utils'
import { awaitsShipping } from './sale-summary'
import { ShipForm } from './ShipForm'

const SALE_CURRENCY = Currency.USD
const CELL_CLASS = 'px-4 py-4 sm:px-5'
const DETAIL_LABEL_CLASS = 'block text-muted-foreground'

const SALE_STATUS_TONE: Partial<Record<SubOrderStatus, StatusTone>> = {
  [SubOrderStatus.Paid]: STATUS_TONE.warning,
  [SubOrderStatus.ProblemReported]: STATUS_TONE.danger,
  [SubOrderStatus.PaidOut]: STATUS_TONE.success,
}

export function SaleCard({ sale }: { sale: Sale }) {
  const { subOrder, lines, shipTo } = sale
  const hold = saleHold(subOrder)
  const needsShipping = awaitsShipping(sale)

  return (
    <li className={cn(PANEL_CLASS, 'overflow-hidden')}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <LineItems lines={lines} />
          <p className="mt-0.5 type-small text-muted-foreground">
            Sold {formatDate(subOrder.createdAt)}
          </p>
        </div>
        <StatusBadge
          label={SALE_STATUS_LABEL[subOrder.status]}
          tone={SALE_STATUS_TONE[subOrder.status] ?? STATUS_TONE.neutral}
        />
      </div>
      <div className="grid divide-y md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,16rem)] md:divide-x md:divide-y-0">
        <div className={CELL_CLASS}>
          <PostalAddress
            heading="Ship to"
            address={shipTo}
            missingNote="No delivery address was collected for this sale."
          />
        </div>
        <div className={cn(CELL_CLASS, 'flex flex-col gap-3 text-sm')}>
          {needsShipping ? (
            <ShipForm
              subOrderId={subOrder.id}
              note={describeSalePayout(subOrder)}
            />
          ) : null}
          {subOrder.trackingNumber === null ? null : (
            <p>
              <span className={DETAIL_LABEL_CLASS}>Tracking number</span>
              <span className="mt-1 block break-all tabular-nums">
                {subOrder.trackingNumber}
              </span>
            </p>
          )}
          {hold === null && !needsShipping ? (
            <p role="status" className="max-w-prose">
              <span className={DETAIL_LABEL_CLASS}>Payout</span>
              <span className="mt-1 block">{describeSalePayout(subOrder)}</span>
            </p>
          ) : null}
        </div>
        <div className={CELL_CLASS}>
          <AmountList
            currency={SALE_CURRENCY}
            className="max-w-none"
            rows={[
              { label: 'Items', minorUnits: subOrder.itemsMinorUnits },
              { label: 'Shipping', minorUnits: subOrder.shippingMinorUnits },
              {
                label: `${SITE.name} fee`,
                minorUnits: -subOrder.commissionMinorUnits,
              },
              {
                label: 'You receive',
                minorUnits: subOrder.sellerTransferMinorUnits,
                isTotal: true,
              },
            ]}
          />
        </div>
      </div>
      {hold === null ? null : (
        <div role="status" className={cn(CELL_CLASS, 'border-t')}>
          <HoldNotice hold={hold} />
        </div>
      )}
    </li>
  )
}
