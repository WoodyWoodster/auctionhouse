import { Currency, SubOrderStatus } from '@auctionhouse/domain'
import { BanknoteIcon, MapPinIcon, TruckIcon } from 'lucide-react'
import { AmountList } from '#/components/marketplace/AmountList'
import { HoldNotice } from '#/components/marketplace/HoldNotice'
import { LineItems } from '#/components/marketplace/LineItems'
import { PostalAddress } from '#/components/marketplace/PostalAddress'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { formatDate } from '@auctionhouse/api-client'
import { describeSalePayout, saleHold } from '@auctionhouse/api-client'
import { SALE_STATUS_LABEL } from '@auctionhouse/api-client'
import type { Sale } from '@auctionhouse/api-client'
import { QUIET_CARD_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { ShipForm } from './ShipForm'

const SALE_CURRENCY = Currency.USD
const ICON_CLASS = 'mt-0.5 size-5 shrink-0 text-muted-foreground'

export function SaleCard({ sale }: { sale: Sale }) {
  const { subOrder, lines, shipTo } = sale
  const hold = saleHold(subOrder)
  const awaitsShipping = subOrder.status === SubOrderStatus.Paid

  return (
    <li
      className={cn(
        QUIET_CARD_CLASS,
        'flex flex-col gap-5 p-5 sm:p-6',
        awaitsShipping && 'border-border-strong shadow-card',
      )}
    >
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
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_17rem] md:items-start md:gap-x-10">
        <div className="flex flex-col gap-5">
          <div
            className={cn(
              'grid gap-5',
              awaitsShipping &&
                'rounded-xl bg-tag-soft p-4 sm:grid-cols-2 sm:gap-x-8 sm:p-5',
            )}
          >
            <div className="flex items-start gap-3">
              <MapPinIcon aria-hidden="true" className={ICON_CLASS} />
              <PostalAddress
                heading="Ship to"
                address={shipTo}
                missingNote="No delivery address was collected for this sale."
              />
            </div>
            {awaitsShipping ? <ShipForm subOrderId={subOrder.id} /> : null}
          </div>
          {subOrder.trackingNumber !== null ? (
            <p className="flex items-start gap-3 text-sm">
              <TruckIcon aria-hidden="true" className={ICON_CLASS} />
              <span>
                <span className="block text-muted-foreground">
                  Tracking number
                </span>
                <span className="break-all">{subOrder.trackingNumber}</span>
              </span>
            </p>
          ) : null}
          <div role="status">
            {hold === null ? (
              <p className="flex max-w-prose items-start gap-3 text-sm">
                <BanknoteIcon aria-hidden="true" className={ICON_CLASS} />
                <span>
                  <span className="block text-muted-foreground">Payout</span>
                  {describeSalePayout(subOrder)}
                </span>
              </p>
            ) : (
              <HoldNotice hold={hold} />
            )}
          </div>
        </div>
        <AmountList
          currency={SALE_CURRENCY}
          className="max-w-none rounded-xl bg-muted p-4"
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
      </div>
    </li>
  )
}
