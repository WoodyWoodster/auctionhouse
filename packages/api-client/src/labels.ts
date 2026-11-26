import {
  DriftReason,
  HeldPayoutReason,
  ListingCondition,
  ListingStatus,
  MessageConcern,
  OrderStatus,
  Region,
  ReportReason,
  ReportSource,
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
  [ListingStatus.Suspended]: 'Hidden, account suspended',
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

export const REPORT_REASON_LABEL: Record<ReportReason, string> = {
  [ReportReason.Counterfeit]: 'Counterfeit or fake',
  [ReportReason.Prohibited]: 'Prohibited or unsafe item',
  [ReportReason.Misleading]: 'Misleading description or photos',
  [ReportReason.IntellectualProperty]: 'Copyright or trademark problem',
  [ReportReason.Other]: 'Something else',
}

export const MESSAGE_CONCERN_LABEL: Record<MessageConcern, string> = {
  [MessageConcern.OffSitePayment]: 'Asks to pay outside Krimsy',
  [MessageConcern.Scam]: 'Possible scam',
  [MessageConcern.Abuse]: 'Threats or harassment',
  [MessageConcern.Sexual]: 'Sexual content',
}

export const REPORT_SOURCE_LABEL: Record<ReportSource, string> = {
  [ReportSource.User]: 'Reported by a user',
  [ReportSource.Automated]: 'Flagged automatically',
  [ReportSource.Appeal]: 'Seller asked for a review',
}

export const DRIFT_REASON_LABEL: Record<DriftReason, string> = {
  [DriftReason.MissingFromLedger]: 'Missing from ledger',
  [DriftReason.AmountMismatch]: 'Amounts differ',
}

export const HELD_PAYOUT_REASON_LABEL: Record<HeldPayoutReason, string> = {
  [HeldPayoutReason.ProblemReported]: 'Buyer reported a problem',
  [HeldPayoutReason.SellerSuspended]: 'Seller is suspended',
}
