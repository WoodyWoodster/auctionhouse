import { OrderStatus, SubOrderStatus } from '@auctionhouse/domain'
import { CALLOUT_TONE, Callout } from '#/components/common/Callout'
import { formatMoney } from '@auctionhouse/api-client'
import type { Order, SubOrder } from '@auctionhouse/api-client'
import { PaymentPending } from './PaymentPending'

const CALLOUT_ROLE = 'status'

interface OrderNoticeProps {
  order: Order
  subOrders: readonly SubOrder[]
  recheck: () => Promise<void>
}

export function OrderNotice({ order, subOrders, recheck }: OrderNoticeProps) {
  if (order.status === OrderStatus.Pending) {
    return <PaymentPending recheck={recheck} />
  }

  if (order.status === OrderStatus.Cancelled) {
    return (
      <Callout role={CALLOUT_ROLE} title="This order was cancelled">
        It was cancelled before payment, so you were not charged.
      </Callout>
    )
  }

  const isAwaitingShipment = subOrders.every(
    (subOrder) => subOrder.status === SubOrderStatus.Paid,
  )
  if (!isAwaitingShipment) {
    return null
  }

  return (
    <Callout
      tone={CALLOUT_TONE.success}
      role={CALLOUT_ROLE}
      title={`Order placed. You paid ${formatMoney(order.totalMinorUnits, order.currency)}.`}
    >
      {subOrders.length > 1
        ? `Each of the ${subOrders.length} sellers has been told to ship. A tracking number appears below as each package goes out.`
        : 'The seller has been told to ship. A tracking number appears below once your package is on its way.'}
    </Callout>
  )
}
