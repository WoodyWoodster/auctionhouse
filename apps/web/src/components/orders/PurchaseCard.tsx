import { type Currency, SubOrderStatus } from '@auctionhouse/domain'
import { TruckIcon } from 'lucide-react'
import { AmountList } from '#/components/marketplace/AmountList'
import { HoldNotice } from '#/components/marketplace/HoldNotice'
import { LineItems } from '#/components/marketplace/LineItems'
import { ProgressSteps } from '#/components/marketplace/ProgressSteps'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { LeaveReview } from '#/components/reviews/LeaveReview'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  canConfirmDelivery,
  canReportProblem,
  describePurchaseProgress,
  purchaseHold,
} from '@auctionhouse/api-client'
import { PURCHASE_STATUS_LABEL } from '@auctionhouse/api-client'
import { QUIET_CARD_CLASS } from '#/lib/layout'
import { purchaseSteps } from '#/lib/marketplace/purchase-progress'
import { REVIEW_STATE, type ReviewState } from '#/lib/marketplace/reviews'
import type { OrderLine, SubOrder } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { ConfirmDelivery } from './ConfirmDelivery'
import { ReportProblem } from './ReportProblem'

interface PurchaseCardProps {
  subOrder: SubOrder
  lines: readonly OrderLine[]
  currency: Currency
  review: ReviewState
  position: string | null
}

export function PurchaseCard({
  subOrder,
  lines,
  currency,
  review,
  position,
}: PurchaseCardProps) {
  const progress = useFocusRequest<HTMLDivElement>()
  const hold = purchaseHold(subOrder)
  const steps = purchaseSteps(subOrder.status)

  return (
    <li className={cn(QUIET_CARD_CLASS, 'flex flex-col gap-5 p-5 sm:p-6')}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          {position === null ? null : (
            <p className="mb-1 text-sm text-muted-foreground">{position}</p>
          )}
          <LineItems lines={lines} />
        </div>
        <StatusBadge
          label={PURCHASE_STATUS_LABEL[subOrder.status]}
          needsAction={subOrder.status === SubOrderStatus.Shipped}
        />
      </div>
      {steps === null ? null : (
        <ProgressSteps label="Progress of this shipment" steps={steps} />
      )}
      {subOrder.trackingNumber !== null ? (
        <p className="flex items-start gap-3 text-sm">
          <TruckIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-muted-foreground"
          />
          <span>
            <span className="text-muted-foreground">Tracking number: </span>
            <span className="break-all">{subOrder.trackingNumber}</span>
          </span>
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
      <AmountList
        currency={currency}
        className="max-w-none border-t pt-4 sm:max-w-xs"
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
    </li>
  )
}
