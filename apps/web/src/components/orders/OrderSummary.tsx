import { OrderStatus } from '@auctionhouse/domain'
import { Panel } from '#/components/common/Panel'
import { AmountList } from '#/components/marketplace/AmountList'
import { BuyerReassurance } from '#/components/marketplace/BuyerReassurance'
import { PostalAddress } from '#/components/marketplace/PostalAddress'
import { SECTION_TITLE_CLASS } from '#/lib/layout'
import type { OrderDetails } from '@auctionhouse/api-client'
import { packageCountLabel } from '#/components/cart/count-label'
import { itemCount } from './order-counts'

const HEADING_ID = 'order-summary-heading'
const DIVIDED_BLOCK_CLASS = 'border-t pt-5'

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

export function OrderSummary({ order, subOrders, lines }: OrderDetails) {
  const isPaid = order.status === OrderStatus.Paid

  return (
    <Panel
      as="aside"
      aria-labelledby={HEADING_ID}
      className="flex flex-col gap-5 lg:sticky lg:top-22"
    >
      <h2 id={HEADING_ID} className={SECTION_TITLE_CLASS}>
        Order summary
      </h2>
      <AmountList
        currency={order.currency}
        className="max-w-none"
        rows={[
          {
            label: `Items (${itemCount(lines)})`,
            minorUnits: sum(
              subOrders.map((subOrder) => subOrder.itemsMinorUnits),
            ),
          },
          {
            label: `Shipping (${packageCountLabel(subOrders.length)})`,
            minorUnits: sum(
              subOrders.map((subOrder) => subOrder.shippingMinorUnits),
            ),
          },
          {
            label: isPaid ? 'Total paid' : 'Total',
            minorUnits: order.totalMinorUnits,
            isTotal: true,
          },
        ]}
      />
      {isPaid || order.deliveryAddress !== null ? (
        <div className={DIVIDED_BLOCK_CLASS}>
          <PostalAddress
            heading="Delivery address"
            address={order.deliveryAddress}
            missingNote="No delivery address was collected for this order."
          />
        </div>
      ) : null}
      {isPaid ? (
        <div className={DIVIDED_BLOCK_CLASS}>
          <BuyerReassurance />
        </div>
      ) : null}
    </Panel>
  )
}
