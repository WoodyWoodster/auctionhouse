import {
  describeSalePayout,
  formatDate,
  type Sale,
  SALE_STATUS_LABEL,
  saleHold,
  TRACKING_LIMITS,
} from '@auctionhouse/api-client'
import { Currency, SubOrderStatus } from '@auctionhouse/domain'
import { useState } from 'react'
import { View } from 'react-native'
import { AmountList } from '@/components/marketplace/amount-list'
import { HoldNotice } from '@/components/marketplace/hold-notice'
import { LineItems } from '@/components/marketplace/line-items'
import { PostalAddress } from '@/components/marketplace/postal-address'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Notice } from '@/components/ui/notice'
import { StatusBadge } from '@/components/ui/status-badge'
import { TextField } from '@/components/ui/text-field'
import { SPACE } from '@/theme/tokens'
import { useShipSale, validateTrackingNumber } from './selling'

const SALE_CURRENCY = Currency.USD

function ShipForm({ subOrderId }: { subOrderId: string }) {
  const [trackingNumber, setTrackingNumber] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const ship = useShipSale(subOrderId)

  function submit() {
    const problem = validateTrackingNumber(trackingNumber)
    setFieldError(problem)
    if (problem === null) {
      ship.run(trackingNumber.trim())
    }
  }

  return (
    <View style={{ gap: SPACE.md }}>
      <TextField
        label="Tracking number"
        hint="Enter it once the parcel is with the carrier. The buyer sees it straight away."
        value={trackingNumber}
        onChangeText={setTrackingNumber}
        error={fieldError}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={TRACKING_LIMITS.maxLength}
      />
      <Notice message={ship.error} />
      <Button
        label="Mark as shipped"
        busyLabel="Saving"
        busy={ship.isRunning}
        onPress={submit}
      />
    </View>
  )
}

export function SaleCard({ sale }: { sale: Sale }) {
  const { subOrder, lines, shipTo } = sale
  const hold = saleHold(subOrder)
  const awaitsShipping = subOrder.status === SubOrderStatus.Paid

  return (
    <Card>
      <View style={{ gap: 2 }}>
        <LineItems lines={lines} />
        <AppText variant="caption" tone="muted">
          Sold {formatDate(subOrder.createdAt)}
        </AppText>
      </View>
      <StatusBadge
        label={SALE_STATUS_LABEL[subOrder.status]}
        needsAction={awaitsShipping}
      />
      <AmountList
        currency={SALE_CURRENCY}
        rows={[
          { label: 'Items', minorUnits: subOrder.itemsMinorUnits },
          { label: 'Shipping', minorUnits: subOrder.shippingMinorUnits },
          { label: 'Marketplace fee', minorUnits: -subOrder.commissionMinorUnits },
          {
            label: 'You receive',
            minorUnits: subOrder.sellerTransferMinorUnits,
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
      <PostalAddress
        heading="Ship to"
        address={shipTo}
        missingNote="No delivery address was collected for this sale."
      />
      {hold === null ? (
        <AppText>{describeSalePayout(subOrder)}</AppText>
      ) : (
        <HoldNotice hold={hold} />
      )}
      {awaitsShipping ? <ShipForm subOrderId={subOrder.id} /> : null}
    </Card>
  )
}
