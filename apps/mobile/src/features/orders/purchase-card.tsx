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
import { ProgressSteps } from '@/components/marketplace/progress-steps'
import { purchaseSteps } from '@/components/marketplace/purchase-progress'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { Notice } from '@/components/ui/notice'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/ui/status-badge'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { ConfirmDelivery } from './confirm-delivery'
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
  position: string | null
}

export function PurchaseCard({
  orderId,
  subOrder,
  lines,
  currency,
  review,
  position,
}: PurchaseCardProps) {
  const theme = useTheme()
  const confirm = useConfirmDelivery(orderId)
  const hold = purchaseHold(subOrder)
  const steps = purchaseSteps(subOrder.status)
  const canConfirm = canConfirmDelivery(subOrder)

  return (
    <Card style={{ gap: SPACE.lg }}>
      <View style={{ gap: SPACE.sm }}>
        {position === null ? null : (
          <AppText variant="small" tone="muted">
            {position}
          </AppText>
        )}
        <LineItems lines={lines} />
        <StatusBadge
          label={PURCHASE_STATUS_LABEL[subOrder.status]}
          needsAction={subOrder.status === SubOrderStatus.Shipped}
        />
      </View>
      {steps === null ? null : (
        <ProgressSteps label="Progress of this shipment" steps={steps} />
      )}
      {subOrder.trackingNumber === null ? null : (
        <View style={{ flexDirection: 'row', gap: SPACE.md }}>
          <Icon name="truck" color={theme.mutedForeground} />
          <AppText variant="detail" selectable style={{ flex: 1 }}>
            <AppText variant="detail" tone="muted">
              Tracking number:{' '}
            </AppText>
            {subOrder.trackingNumber}
          </AppText>
        </View>
      )}
      <View accessibilityLiveRegion="polite">
        {hold === null ? (
          <AppText variant="detail">{describePurchaseProgress(subOrder)}</AppText>
        ) : (
          <HoldNotice hold={hold} />
        )}
      </View>
      {canConfirm ? (
        <ConfirmDelivery
          isConfirming={confirm.isRunning}
          error={confirm.error}
          onConfirm={() => confirm.run(subOrder.id)}
        />
      ) : (
        <Notice message={confirm.error} />
      )}
      {canReportProblem(subOrder) ? (
        <ReportProblem orderId={orderId} subOrderId={subOrder.id} />
      ) : null}
      {review === REVIEW_STATE.unavailable ? null : (
        <LeaveReview
          subOrderId={subOrder.id}
          isReviewed={review === REVIEW_STATE.reviewed}
        />
      )}
      <Separator />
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
    </Card>
  )
}
