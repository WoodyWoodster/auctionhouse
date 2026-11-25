import {
  AUTO_DELIVERY_DAYS,
  DeliverySource,
  PROBLEM_WINDOW_DAYS,
  SubOrderStatus,
} from '@auctionhouse/domain'
import { formatDate } from '#/lib/dates'
import type { SubOrder } from './types'

const MS_PER_DAY = 86_400_000

type Describe = (subOrder: SubOrder) => string

export interface HoldDetails {
  title: string
  summary: string
  descriptionLabel: string
  description: string | null
}

function dayCount(days: number): string {
  return days === 1 ? '1 day' : `${days} days`
}

function daysAfter(isoTimestamp: string, days: number): string {
  return new Date(
    new Date(isoTimestamp).getTime() + days * MS_PER_DAY,
  ).toISOString()
}

function latestDelivery({ shippedAt }: SubOrder): string {
  return shippedAt === null
    ? `${dayCount(AUTO_DELIVERY_DAYS)} after it shipped at the latest`
    : `on ${formatDate(daysAfter(shippedAt, AUTO_DELIVERY_DAYS))} at the latest`
}

function payoutDue({ deliveredAt }: SubOrder): string {
  return deliveredAt === null
    ? `${dayCount(PROBLEM_WINDOW_DAYS)} after delivery`
    : `on ${formatDate(daysAfter(deliveredAt, PROBLEM_WINDOW_DAYS))}`
}

function deliveredOn({ deliveredAt }: SubOrder): string {
  return deliveredAt === null ? '' : ` on ${formatDate(deliveredAt)}`
}

function reportedOn({ problemReportedAt }: SubOrder): string {
  return problemReportedAt === null
    ? ''
    : ` on ${formatDate(problemReportedAt)}`
}

function isAutomaticDelivery(
  source: DeliverySource | null,
): source is typeof DeliverySource.Carrier | typeof DeliverySource.Timeout {
  return source === DeliverySource.Carrier || source === DeliverySource.Timeout
}

function howDelivered(subOrder: SubOrder): string {
  return subOrder.deliverySource === DeliverySource.Carrier
    ? `The carrier reported this as delivered${deliveredOn(subOrder)}.`
    : `This counted as delivered${deliveredOn(subOrder)}, ${dayCount(AUTO_DELIVERY_DAYS)} after it shipped.`
}

const PURCHASE_PROGRESS: Record<SubOrderStatus, Describe> = {
  [SubOrderStatus.Pending]: () => 'Waiting for your payment to be confirmed.',
  [SubOrderStatus.Paid]: () =>
    'The seller has been told to ship this. A tracking number appears here once it is on its way.',
  [SubOrderStatus.Shipped]: (subOrder) =>
    `When it arrives, confirm delivery below to pay the seller straight away. If you do nothing, this counts as delivered when the carrier says so, or ${latestDelivery(subOrder)}, and the seller is paid ${dayCount(PROBLEM_WINDOW_DAYS)} after that. If it does not arrive or something is wrong, report a problem before then.`,
  [SubOrderStatus.Delivered]: (subOrder) =>
    isAutomaticDelivery(subOrder.deliverySource)
      ? `${howDelivered(subOrder)} The seller is paid ${payoutDue(subOrder)}. If it has not arrived or something is wrong, report a problem before then to pause the payment.`
      : 'This is marked as delivered and your payment is being released to the seller.',
  [SubOrderStatus.ProblemReported]: () =>
    'Payment to the seller is paused while your report is reviewed.',
  [SubOrderStatus.PayingOut]: () =>
    'Delivered. Your payment is being sent to the seller.',
  [SubOrderStatus.PaidOut]: () => 'Delivered. The seller has been paid.',
  [SubOrderStatus.Refunding]: () => 'Your refund for this is being processed.',
  [SubOrderStatus.Refunded]: () => 'This was refunded to you.',
  [SubOrderStatus.Cancelled]: () =>
    'This was cancelled before payment, so you were not charged for it.',
}

const SALE_PAYOUT: Record<SubOrderStatus, Describe> = {
  [SubOrderStatus.Pending]: () => 'Waiting for the buyer to pay.',
  [SubOrderStatus.Paid]: () =>
    'Ship this, then enter the tracking number. Your payout follows delivery.',
  [SubOrderStatus.Shipped]: (subOrder) =>
    `You are paid as soon as the buyer confirms delivery. If they do not confirm, this counts as delivered when the carrier says so, or ${latestDelivery(subOrder)}, and you are paid ${dayCount(PROBLEM_WINDOW_DAYS)} after that unless the buyer reports a problem.`,
  [SubOrderStatus.Delivered]: (subOrder) =>
    isAutomaticDelivery(subOrder.deliverySource)
      ? `${howDelivered(subOrder)} You are paid ${payoutDue(subOrder)} unless the buyer reports a problem first.`
      : 'Your payout is due now. If it does not arrive, check that your payout setup is still active.',
  [SubOrderStatus.ProblemReported]: () =>
    'Your payout is on hold while the report from the buyer is reviewed.',
  [SubOrderStatus.PayingOut]: () => 'Your payout is being sent.',
  [SubOrderStatus.PaidOut]: () => 'Your payout has been sent.',
  [SubOrderStatus.Refunding]: () =>
    'The buyer is being refunded, so there is no payout for this sale.',
  [SubOrderStatus.Refunded]: () =>
    'The buyer was refunded, so there is no payout for this sale.',
  [SubOrderStatus.Cancelled]: () => 'This sale was cancelled before payment.',
}

export function describePurchaseProgress(subOrder: SubOrder): string {
  return PURCHASE_PROGRESS[subOrder.status](subOrder)
}

export function describeSalePayout(subOrder: SubOrder): string {
  return SALE_PAYOUT[subOrder.status](subOrder)
}

export function canConfirmDelivery(subOrder: SubOrder): boolean {
  return subOrder.status === SubOrderStatus.Shipped
}

export function canReportProblem(subOrder: SubOrder): boolean {
  return (
    subOrder.status === SubOrderStatus.Shipped ||
    subOrder.status === SubOrderStatus.Delivered
  )
}

export function purchaseHold(subOrder: SubOrder): HoldDetails | null {
  if (subOrder.status !== SubOrderStatus.ProblemReported) {
    return null
  }
  return {
    title: 'Payment to the seller is paused',
    summary: `You reported a problem${reportedOn(subOrder)}. Auctionhouse staff will review it and either refund you or release the payment to the seller.`,
    descriptionLabel: 'What you told us',
    description: subOrder.problemDescription,
  }
}

export function saleHold(subOrder: SubOrder): HoldDetails | null {
  if (subOrder.status !== SubOrderStatus.ProblemReported) {
    return null
  }
  return {
    title: 'Payout on hold',
    summary: `The buyer reported a problem${reportedOn(subOrder)}. Your payout is paused until Auctionhouse staff review it and either release the payout to you or refund the buyer.`,
    descriptionLabel: 'What the buyer wrote',
    description: subOrder.problemDescription,
  }
}
