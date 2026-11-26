import { OrderStatus, SubOrderStatus } from '@auctionhouse/domain'
import { STATUS_TONE, type StatusTone } from '#/components/marketplace/StatusBadge'

export const ORDER_STATUS_TONE: Record<OrderStatus, StatusTone> = {
  [OrderStatus.Pending]: STATUS_TONE.warning,
  [OrderStatus.Paid]: STATUS_TONE.success,
  [OrderStatus.Cancelled]: STATUS_TONE.neutral,
}

export const PURCHASE_STATUS_TONE: Record<SubOrderStatus, StatusTone> = {
  [SubOrderStatus.Pending]: STATUS_TONE.warning,
  [SubOrderStatus.Paid]: STATUS_TONE.neutral,
  [SubOrderStatus.Shipped]: STATUS_TONE.info,
  [SubOrderStatus.Delivered]: STATUS_TONE.success,
  [SubOrderStatus.ProblemReported]: STATUS_TONE.warning,
  [SubOrderStatus.PayingOut]: STATUS_TONE.success,
  [SubOrderStatus.PaidOut]: STATUS_TONE.success,
  [SubOrderStatus.Refunding]: STATUS_TONE.neutral,
  [SubOrderStatus.Refunded]: STATUS_TONE.neutral,
  [SubOrderStatus.Cancelled]: STATUS_TONE.neutral,
}
