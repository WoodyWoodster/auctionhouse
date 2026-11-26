import type { Currency } from '@auctionhouse/domain'
import { TruckIcon } from 'lucide-react'
import { Panel } from '#/components/common/Panel'
import { HoldNotice } from '#/components/marketplace/HoldNotice'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { LeaveReview } from '#/components/reviews/LeaveReview'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  PURCHASE_STATUS_LABEL,
  describePurchaseProgress,
  purchaseHold,
} from '@auctionhouse/api-client'
import type { OrderLine, SubOrder } from '@auctionhouse/api-client'
import { REVIEW_STATE, type ReviewState } from '#/lib/marketplace/reviews'
import { PackageActions } from './PackageActions'
import { PackageItems, PackageTotals } from './PackageLines'
import { PackageTimeline } from './PackageTimeline'
import { packageTimeline } from './package-timeline'
import { PURCHASE_STATUS_TONE } from './status-tone'

interface PurchaseCardProps {
  subOrder: SubOrder
  lines: readonly OrderLine[]
  currency: Currency
  review: ReviewState
  heading: string
}

export function PurchaseCard({
  subOrder,
  lines,
  currency,
  review,
  heading,
}: PurchaseCardProps) {
  const progress = useFocusRequest<HTMLDivElement>()
  const hold = purchaseHold(subOrder)
  const steps = packageTimeline(subOrder)
  const headingId = `package-${subOrder.id}`

  return (
    <Panel as="li" padded={false} className="overflow-hidden">
      <section aria-labelledby={headingId}>
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b bg-surface px-4 py-2 sm:px-6">
          <h2 id={headingId} className="type-title-sm">
            {heading}
          </h2>
          <StatusBadge
            label={PURCHASE_STATUS_LABEL[subOrder.status]}
            tone={PURCHASE_STATUS_TONE[subOrder.status]}
          />
        </div>
        <div className="border-b px-4 py-4 sm:px-6">
          <PackageItems lines={lines} currency={currency} />
        </div>
        <div className="flex flex-col gap-5 p-4 sm:p-6">
          {steps === null ? null : <PackageTimeline steps={steps} />}
          {subOrder.trackingNumber === null ? null : (
            <p className="flex items-start gap-2 type-ui">
              <TruckIcon
                aria-hidden="true"
                strokeWidth={1.5}
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <span>
                <span className="text-muted-foreground max-sm:block">
                  Tracking number{' '}
                </span>
                <span className="font-medium break-all tabular-nums">
                  {subOrder.trackingNumber}
                </span>
              </span>
            </p>
          )}
          <div
            ref={progress.targetRef}
            tabIndex={-1}
            role="status"
            className="rounded-sm"
          >
            {hold === null ? (
              <p className="max-w-prose type-ui text-pretty">
                {describePurchaseProgress(subOrder)}
              </p>
            ) : (
              <HoldNotice hold={hold} />
            )}
          </div>
          <PackageActions
            subOrder={subOrder}
            onChanged={progress.requestFocus}
          />
          {review === REVIEW_STATE.unavailable ? null : (
            <div className="border-t pt-5">
              <LeaveReview
                subOrderId={subOrder.id}
                isReviewed={review === REVIEW_STATE.reviewed}
              />
            </div>
          )}
        </div>
        <div className="border-t px-4 py-3 sm:px-6">
          <PackageTotals
            itemsMinorUnits={subOrder.itemsMinorUnits}
            shippingMinorUnits={subOrder.shippingMinorUnits}
            currency={currency}
          />
        </div>
      </section>
    </Panel>
  )
}
