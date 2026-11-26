import {
  describeSalePayout,
  formatDate,
  type Sale,
  SALE_STATUS_LABEL,
  saleHold,
} from '@auctionhouse/api-client'
import { Currency, SubOrderStatus } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AmountList } from '@/components/marketplace/amount-list'
import { HoldNotice } from '@/components/marketplace/hold-notice'
import { LineItems } from '@/components/marketplace/line-items'
import { PostalAddress } from '@/components/marketplace/postal-address'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  STATUS_TONE,
  StatusBadge,
  type StatusTone,
} from '@/components/ui/status-badge'
import { APP_NAME } from '@/lib/brand'
import { SPACE } from '@/theme/tokens'
import { awaitsShipping } from './seller-summary'
import { ShipForm } from './ship-form'

const SALE_CURRENCY = Currency.USD

const SALE_STATUS_TONE: Partial<Record<SubOrderStatus, StatusTone>> = {
  [SubOrderStatus.Paid]: STATUS_TONE.warning,
  [SubOrderStatus.ProblemReported]: STATUS_TONE.danger,
  [SubOrderStatus.PaidOut]: STATUS_TONE.success,
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: SPACE.xxs }}>
      <AppText variant="small" tone="muted">
        {label}
      </AppText>
      <AppText variant="ui" tabular selectable>
        {value}
      </AppText>
    </View>
  )
}

export function SaleCard({ sale }: { sale: Sale }) {
  const { subOrder, lines, shipTo } = sale
  const hold = saleHold(subOrder)
  const needsShipping = awaitsShipping(sale)
  const payout = describeSalePayout(subOrder)

  return (
    <Card style={{ gap: SPACE.lg }}>
      <View style={{ gap: SPACE.sm }}>
        <View style={{ gap: SPACE.xxs }}>
          <LineItems lines={lines} />
          <AppText variant="small" tone="muted" tabular>
            Sold {formatDate(subOrder.createdAt)}
          </AppText>
        </View>
        <StatusBadge
          label={SALE_STATUS_LABEL[subOrder.status]}
          tone={SALE_STATUS_TONE[subOrder.status] ?? STATUS_TONE.neutral}
        />
      </View>
      <Separator />
      <PostalAddress
        heading="Ship to"
        address={shipTo}
        missingNote="No delivery address was collected for this sale."
      />
      {subOrder.trackingNumber === null ? null : (
        <Detail label="Tracking number" value={subOrder.trackingNumber} />
      )}
      {needsShipping ? <ShipForm subOrderId={subOrder.id} note={payout} /> : null}
      {hold === null ? null : <HoldNotice hold={hold} />}
      {hold === null && !needsShipping ? (
        <Detail label="Payout" value={payout} />
      ) : null}
      <Separator />
      <AmountList
        currency={SALE_CURRENCY}
        rows={[
          { label: 'Items', minorUnits: subOrder.itemsMinorUnits },
          { label: 'Shipping', minorUnits: subOrder.shippingMinorUnits },
          { label: `${APP_NAME} fee`, minorUnits: -subOrder.commissionMinorUnits },
          {
            label: 'You receive',
            minorUnits: subOrder.sellerTransferMinorUnits,
            isTotal: true,
          },
        ]}
      />
    </Card>
  )
}
