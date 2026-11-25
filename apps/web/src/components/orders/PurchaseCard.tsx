import { type Currency, SubOrderStatus } from '@auctionhouse/domain'
import { AmountList } from '#/components/marketplace/AmountList'
import { LineItems } from '#/components/marketplace/LineItems'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { PURCHASE_STATUS_LABEL } from '#/lib/marketplace/labels'
import type { OrderLine, SubOrder } from '#/lib/marketplace/types'
import { ConfirmDelivery } from './ConfirmDelivery'

interface PurchaseCardProps {
  subOrder: SubOrder
  lines: readonly OrderLine[]
  currency: Currency
}

export function PurchaseCard({ subOrder, lines, currency }: PurchaseCardProps) {
  const isShipped = subOrder.status === SubOrderStatus.Shipped

  return (
    <li className="flex flex-col gap-4 rounded-lg border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <LineItems lines={lines} />
        <StatusBadge
          label={PURCHASE_STATUS_LABEL[subOrder.status]}
          needsAction={isShipped}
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
      {isShipped ? <ConfirmDelivery subOrderId={subOrder.id} /> : null}
    </li>
  )
}
