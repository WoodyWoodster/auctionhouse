import type { OrderDetails } from '@auctionhouse/api-client'
import { OrderStatus } from '@auctionhouse/domain'
import { AmountList } from '@/components/marketplace/amount-list'
import { BuyerReassurance } from '@/components/marketplace/buyer-reassurance'
import { PostalAddress } from '@/components/marketplace/postal-address'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { packageCountLabel } from '@/features/cart/count-label'
import { SPACE } from '@/theme/tokens'
import { itemCount } from './order-counts'
import { isProtectionActive } from './order-rules'

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

export function OrderSummary({ order, subOrders, lines }: OrderDetails) {
  const isPaid = order.status === OrderStatus.Paid

  return (
    <Card style={{ gap: SPACE.lg }}>
      <AppText variant="titleMd">Order summary</AppText>
      <AmountList
        currency={order.currency}
        rows={[
          {
            label: `Items (${itemCount(lines)})`,
            minorUnits: sum(subOrders.map((subOrder) => subOrder.itemsMinorUnits)),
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
        <>
          <Separator />
          <PostalAddress
            heading="Delivery address"
            address={order.deliveryAddress}
            missingNote="No delivery address was collected for this order."
          />
        </>
      ) : null}
      {isPaid && isProtectionActive(subOrders) ? (
        <>
          <Separator />
          <BuyerReassurance />
        </>
      ) : null}
    </Card>
  )
}
