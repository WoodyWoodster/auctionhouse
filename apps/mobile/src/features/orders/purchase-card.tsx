import {
  describePurchaseProgress,
  type OrderLine,
  PURCHASE_STATUS_LABEL,
  purchaseHold,
  type SubOrder,
} from '@auctionhouse/api-client'
import type { Currency } from '@auctionhouse/domain'
import { View } from 'react-native'
import { HoldNotice } from '@/components/marketplace/hold-notice'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { Separator } from '@/components/ui/separator'
import { StatusBadge } from '@/components/ui/status-badge'
import { HAIRLINE, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { LeaveReview } from './leave-review'
import { REVIEW_STATE, type ReviewState } from './order-rules'
import { PackageActions } from './package-actions'
import { PackageItems, PackageTotals } from './package-lines'
import { PackageTimeline } from './package-timeline'
import { PURCHASE_STATUS_TONE } from './status-tone'
import { timelineSteps } from './timeline-steps'

function TrackingNumber({ value }: { value: string }) {
  const theme = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm }}>
      <Icon name="truck" color={theme.mutedForeground} />
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <AppText variant="small" tone="muted">
          Tracking number
        </AppText>
        <AppText variant="ui" weight="medium" tabular selectable>
          {value}
        </AppText>
      </View>
    </View>
  )
}

interface PurchaseCardProps {
  orderId: string
  subOrder: SubOrder
  lines: readonly OrderLine[]
  currency: Currency
  review: ReviewState
  heading: string
  showsTotals: boolean
}

export function PurchaseCard({
  orderId,
  subOrder,
  lines,
  currency,
  review,
  heading,
  showsTotals,
}: PurchaseCardProps) {
  const theme = useTheme()
  const hold = purchaseHold(subOrder)
  const steps = timelineSteps(subOrder)
  const divider = { borderColor: theme.border } as const

  return (
    <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
      <View
        style={[
          {
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            columnGap: SPACE.md,
            rowGap: SPACE.xs,
            paddingHorizontal: LAYOUT.panelPadding,
            paddingVertical: SPACE.md,
            borderBottomWidth: HAIRLINE,
            backgroundColor: theme.surface,
          },
          divider,
        ]}
      >
        <AppText variant="titleSm">{heading}</AppText>
        <View>
          <StatusBadge
            label={PURCHASE_STATUS_LABEL[subOrder.status]}
            tone={PURCHASE_STATUS_TONE[subOrder.status]}
          />
        </View>
      </View>
      <View
        style={[
          { padding: LAYOUT.panelPadding, borderBottomWidth: HAIRLINE },
          divider,
        ]}
      >
        <PackageItems lines={lines} currency={currency} />
      </View>
      <View style={{ padding: LAYOUT.panelPadding, gap: SPACE.lg }}>
        {steps === null ? null : <PackageTimeline steps={steps} />}
        {subOrder.trackingNumber === null ? null : (
          <TrackingNumber value={subOrder.trackingNumber} />
        )}
        <View accessibilityLiveRegion="polite">
          {hold === null ? (
            <AppText variant="ui">{describePurchaseProgress(subOrder)}</AppText>
          ) : (
            <HoldNotice hold={hold} />
          )}
        </View>
        <PackageActions orderId={orderId} subOrder={subOrder} />
        {review === REVIEW_STATE.unavailable ? null : (
          <>
            <Separator />
            <LeaveReview
              subOrderId={subOrder.id}
              isReviewed={review === REVIEW_STATE.reviewed}
            />
          </>
        )}
      </View>
      {showsTotals ? (
        <View
          style={[
            {
              paddingHorizontal: LAYOUT.panelPadding,
              paddingVertical: SPACE.md,
              borderTopWidth: HAIRLINE,
            },
            divider,
          ]}
        >
          <PackageTotals
            itemsMinorUnits={subOrder.itemsMinorUnits}
            shippingMinorUnits={subOrder.shippingMinorUnits}
            currency={currency}
          />
        </View>
      ) : null}
    </Card>
  )
}
