import { type Currency, SubOrderStatus } from '@auctionhouse/domain'
import { AmountList } from '#/components/marketplace/AmountList'
import { HoldNotice } from '#/components/marketplace/HoldNotice'
import { LineItems } from '#/components/marketplace/LineItems'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { LeaveReview } from '#/components/reviews/LeaveReview'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  canConfirmDelivery,
  canReportProblem,
  describePurchaseProgress,
  purchaseHold,
} from '#/lib/marketplace/fulfilment'
import { PURCHASE_STATUS_LABEL } from '#/lib/marketplace/labels'
import { REVIEW_STATE, type ReviewState } from '#/lib/marketplace/reviews'
import type { OrderLine, SubOrder } from '#/lib/marketplace/types'
import { ConfirmDelivery } from './ConfirmDelivery'
import { ReportProblem } from './ReportProblem'

interface PurchaseCardProps {
  subOrder: SubOrder
  lines: readonly OrderLine[]
  currency: Currency
  review: ReviewState
}

export function PurchaseCard({
  subOrder,
  lines,
  currency,
  review,
}: PurchaseCardProps) {
  const progress = useFocusRequest<HTMLDivElement>()
  const hold = purchaseHold(subOrder)

  return (
    <li className="flex flex-col gap-4 rounded-lg border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <LineItems lines={lines} />
        <StatusBadge
          label={PURCHASE_STATUS_LABEL[subOrder.status]}
          needsAction={subOrder.status === SubOrderStatus.Shipped}
        />
      </div>
      <AmountList
        currency={currency}
        rows={[
          { label: 'Items', minorUnits: subOrder.itemsMinorUnits },
          { label: 'Shipping', minorUnits: subOrder.shippingMinorUnits },
          {
            label: 'Total',
            minorUnits: subOrder.itemsMinorUnits + subOrder.shippingMinorUnits,
            isTotal: true,
          },
        ]}
      />
      {subOrder.trackingNumber !== null ? (
        <p className="text-sm">
          <span className="text-muted-foreground">Tracking number: </span>
          <span className="break-all">{subOrder.trackingNumber}</span>
        </p>
      ) : null}
      <div
        ref={progress.targetRef}
        tabIndex={-1}
        role="status"
        className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {hold === null ? (
          <p className="max-w-prose">{describePurchaseProgress(subOrder)}</p>
        ) : (
          <HoldNotice hold={hold} />
        )}
      </div>
      {canConfirmDelivery(subOrder) ? (
        <ConfirmDelivery
          subOrderId={subOrder.id}
          onConfirmed={progress.requestFocus}
        />
      ) : null}
      {canReportProblem(subOrder) ? (
        <ReportProblem
          subOrderId={subOrder.id}
          onReported={progress.requestFocus}
        />
      ) : null}
      {review === REVIEW_STATE.unavailable ? null : (
        <LeaveReview
          subOrderId={subOrder.id}
          isReviewed={review === REVIEW_STATE.reviewed}
        />
      )}
    </li>
  )
}
