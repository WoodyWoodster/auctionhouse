import { Currency, SubOrderStatus } from '@auctionhouse/domain'
import { AmountList } from '#/components/marketplace/AmountList'
import { HoldNotice } from '#/components/marketplace/HoldNotice'
import { LineItems } from '#/components/marketplace/LineItems'
import { PostalAddress } from '#/components/marketplace/PostalAddress'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { formatDate } from '@auctionhouse/api-client'
import { describeSalePayout, saleHold } from '@auctionhouse/api-client'
import { SALE_STATUS_LABEL } from '@auctionhouse/api-client'
import type { Sale } from '@auctionhouse/api-client'
import { ShipForm } from './ShipForm'

const SALE_CURRENCY = Currency.USD

export function SaleCard({ sale }: { sale: Sale }) {
  const { subOrder, lines, shipTo } = sale
  const hold = saleHold(subOrder)
  const awaitsShipping = subOrder.status === SubOrderStatus.Paid

  return (
    <li className="flex flex-col gap-4 rounded-lg border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <LineItems lines={lines} />
          <p className="mt-1 text-sm text-muted-foreground">
            Sold {formatDate(subOrder.createdAt)}
          </p>
        </div>
        <StatusBadge
          label={SALE_STATUS_LABEL[subOrder.status]}
          needsAction={awaitsShipping}
        />
      </div>
      <AmountList
        currency={SALE_CURRENCY}
        rows={[
          { label: 'Items', minorUnits: subOrder.itemsMinorUnits },
          { label: 'Shipping', minorUnits: subOrder.shippingMinorUnits },
          {
            label: 'Marketplace fee',
            minorUnits: -subOrder.commissionMinorUnits,
          },
          {
            label: 'You receive',
            minorUnits: subOrder.sellerTransferMinorUnits,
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
      <PostalAddress
        heading="Ship to"
        address={shipTo}
        missingNote="No delivery address was collected for this sale."
      />
      <div role="status">
        {hold === null ? (
          <p className="max-w-prose text-sm">{describeSalePayout(subOrder)}</p>
        ) : (
          <HoldNotice hold={hold} />
        )}
      </div>
      {awaitsShipping ? <ShipForm subOrderId={subOrder.id} /> : null}
    </li>
  )
}
