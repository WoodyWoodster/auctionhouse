import {
  ListingCondition,
  ListingStatus,
  OrderStatus,
  Region,
  SubOrderStatus,
  TraderStatus,
} from '@auctionhouse/domain'

export const CONDITION_LABEL: Record<ListingCondition, string> = {
  [ListingCondition.New]: 'New',
  [ListingCondition.MadeToOrder]: 'Made to order',
  [ListingCondition.Used]: 'Used',
}

export const TRADER_STATUS_LABEL: Record<TraderStatus, string> = {
  [TraderStatus.Private]: 'Private individual',
  [TraderStatus.Trader]: 'Business',
}

export const REGION_LABEL: Record<Region, string> = {
  [Region.US]: 'United States',
  [Region.UK]: 'United Kingdom',
  [Region.EU]: 'European Union',
}

export const LISTING_STATUS_LABEL: Record<ListingStatus, string> = {
  [ListingStatus.Draft]: 'Draft',
  [ListingStatus.Active]: 'Published',
  [ListingStatus.Sold]: 'Sold',
  [ListingStatus.Removed]: 'Removed',
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  [OrderStatus.Pending]: 'Payment not confirmed',
  [OrderStatus.Paid]: 'Paid',
  [OrderStatus.Cancelled]: 'Cancelled',
}

export const PURCHASE_STATUS_LABEL: Record<SubOrderStatus, string> = {
  [SubOrderStatus.Pending]: 'Awaiting payment',
  [SubOrderStatus.Paid]: 'Paid, waiting for the seller to ship',
  [SubOrderStatus.Shipped]: 'Shipped',
  [SubOrderStatus.Delivered]: 'Delivered',
  [SubOrderStatus.ProblemReported]: 'Problem reported, under review',
  [SubOrderStatus.PayingOut]: 'Paying the seller',
  [SubOrderStatus.PaidOut]: 'Delivered, seller paid',
  [SubOrderStatus.Refunding]: 'Refund in progress',
  [SubOrderStatus.Refunded]: 'Refunded',
  [SubOrderStatus.Cancelled]: 'Cancelled',
}

export const SALE_STATUS_LABEL: Record<SubOrderStatus, string> = {
  [SubOrderStatus.Pending]: 'Awaiting payment',
  [SubOrderStatus.Paid]: 'Paid, ready to ship',
  [SubOrderStatus.Shipped]: 'Shipped, waiting for the buyer',
  [SubOrderStatus.Delivered]: 'Delivered, payout not sent yet',
  [SubOrderStatus.ProblemReported]: 'Buyer reported a problem, payout on hold',
  [SubOrderStatus.PayingOut]: 'Paying you',
  [SubOrderStatus.PaidOut]: 'Paid out',
  [SubOrderStatus.Refunding]: 'Refund in progress',
  [SubOrderStatus.Refunded]: 'Refunded',
  [SubOrderStatus.Cancelled]: 'Cancelled',
}
