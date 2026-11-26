import { formatMoney, type Order, type SubOrder } from '@auctionhouse/api-client'
import { OrderStatus, SubOrderStatus } from '@auctionhouse/domain'
import { Notice, NOTICE_KIND } from '@/components/ui/notice'
import { PaymentPending } from './payment-pending'

function nextStepNote(packageCount: number): string {
  return packageCount > 1
    ? `Each of the ${packageCount} sellers ships their own package. Follow each one below.`
    : 'Follow your package below.'
}

interface OrderNoticeProps {
  order: Order
  subOrders: readonly SubOrder[]
  recheck: () => Promise<unknown>
}

export function OrderNotice({ order, subOrders, recheck }: OrderNoticeProps) {
  if (order.status === OrderStatus.Pending) {
    return <PaymentPending recheck={recheck} />
  }
  if (order.status === OrderStatus.Cancelled) {
    return (
      <Notice
        kind={NOTICE_KIND.status}
        title="This order was cancelled"
        message="It was cancelled before payment, so you were not charged."
      />
    )
  }
  const isAwaitingShipment = subOrders.every(
    (subOrder) => subOrder.status === SubOrderStatus.Paid,
  )
  if (!isAwaitingShipment) {
    return null
  }
  return (
    <Notice
      kind={NOTICE_KIND.success}
      title={`Order placed. You paid ${formatMoney(order.totalMinorUnits, order.currency)}.`}
      message={nextStepNote(subOrders.length)}
    />
  )
}
