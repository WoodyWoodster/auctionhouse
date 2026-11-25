import {
  canConfirmDelivery,
  canReportProblem,
  describePurchaseProgress,
  type OrderLine,
  PURCHASE_STATUS_LABEL,
  purchaseHold,
  type SubOrder,
} from '@auctionhouse/api-client'
import { type Currency, SubOrderStatus } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AmountList } from '@/components/marketplace/amount-list'
import { HoldNotice } from '@/components/marketplace/hold-notice'
import { LineItems } from '@/components/marketplace/line-items'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Notice } from '@/components/ui/notice'
import { StatusBadge } from '@/components/ui/status-badge'
import { LeaveReview } from './leave-review'
import { REVIEW_STATE, type ReviewState } from './order-rules'
import { useConfirmDelivery } from './queries'
import { ReportProblem } from './report-problem'

interface PurchaseCardProps {
  orderId: string
  subOrder: SubOrder
  lines: readonly OrderLine[]
  currency: Currency
  review: ReviewState
}

export function PurchaseCard({
  orderId,
  subOrder,
  lines,
  currency,
  review,
}: PurchaseCardProps) {
  const confirm = useConfirmDelivery(orderId)
  const hold = purchaseHold(subOrder)

  return (
    <Card>
      <LineItems lines={lines} />
      <StatusBadge
        label={PURCHASE_STATUS_LABEL[subOrder.status]}
        needsAction={subOrder.status === SubOrderStatus.Shipped}
      />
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
      {subOrder.trackingNumber === null ? null : (
        <AppText selectable>
          <AppText tone="muted">Tracking number: </AppText>
          {subOrder.trackingNumber}
        </AppText>
      )}
      <View accessibilityLiveRegion="polite">
        {hold === null ? (
          <AppText>{describePurchaseProgress(subOrder)}</AppText>
        ) : (
          <HoldNotice hold={hold} />
        )}
      </View>
      <Notice message={confirm.error} />
      {canConfirmDelivery(subOrder) ? (
        <Button
          label="Confirm delivery"
          busyLabel="Confirming"
          accessibilityHint="Tells us it arrived and pays the seller"
          busy={confirm.isRunning}
          onPress={() => confirm.run(subOrder.id)}
        />
      ) : null}
      {canReportProblem(subOrder) ? (
        <ReportProblem orderId={orderId} subOrderId={subOrder.id} />
      ) : null}
      {review === REVIEW_STATE.unavailable ? null : (
        <LeaveReview
          subOrderId={subOrder.id}
          isReviewed={review === REVIEW_STATE.reviewed}
        />
      )}
    </Card>
  )
}
