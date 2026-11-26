import { formatMoney } from '@auctionhouse/api-client'
import {
  AUTO_DELIVERY_DAYS,
  CHECKOUT_SESSION_TTL_MS,
  Currency,
  GUEST_CART_TTL_MS,
  MAX_CART_LINES,
  PROBLEM_WINDOW_DAYS,
  STRIKES_BEFORE_REVIEW,
  STRIKE_WINDOW_DAYS,
  splitSubOrder,
} from '@auctionhouse/domain'
import {
  SELLER_FEE_PERCENT,
  STANDARD_SELLER_FEE,
} from '#/lib/marketplace/seller-fee'

const BASIS_POINTS_PER_WHOLE = 10_000
const MS_PER_MINUTE = 60_000
const MS_PER_DAY = 86_400_000

export function usd(minorUnits: number): string {
  return formatMoney(minorUnits, Currency.USD)
}

function days(count: number): string {
  return count === 1 ? '1 day' : `${count} days`
}

export const POLICY = {
  feePercent: `${SELLER_FEE_PERCENT}%`,
  feeMinimum: usd(STANDARD_SELLER_FEE.minimumMinorUnits),
  noCharge: usd(0),
  problemWindow: days(PROBLEM_WINDOW_DAYS),
  autoDelivery: days(AUTO_DELIVERY_DAYS),
  latestPayout: days(AUTO_DELIVERY_DAYS + PROBLEM_WINDOW_DAYS),
  strikeWindow: days(STRIKE_WINDOW_DAYS),
  strikesBeforeReview: STRIKES_BEFORE_REVIEW,
  cartLimit: MAX_CART_LINES,
  guestCartKept: days(GUEST_CART_TTL_MS / MS_PER_DAY),
  checkoutMinutes: CHECKOUT_SESSION_TTL_MS / MS_PER_MINUTE,
} as const

export interface SaleLine {
  itemMinorUnits: number
  shippingMinorUnits: number
}

export interface SaleBreakdown {
  itemsMinorUnits: number
  shippingMinorUnits: number
  totalMinorUnits: number
  percentageMinorUnits: number
  feeMinorUnits: number
  payoutMinorUnits: number
  isMinimumFee: boolean
}

export function breakDownSale(lines: readonly SaleLine[]): SaleBreakdown {
  const itemsMinorUnits = lines.reduce(
    (sum, line) => sum + line.itemMinorUnits,
    0,
  )
  const shippingMinorUnits = lines.reduce(
    (sum, line) => sum + line.shippingMinorUnits,
    0,
  )
  const totalMinorUnits = itemsMinorUnits + shippingMinorUnits
  const split = splitSubOrder(
    lines.map((line) => ({
      grossMinorUnits: line.itemMinorUnits + line.shippingMinorUnits,
      rule: STANDARD_SELLER_FEE,
    })),
  )
  const percentageMinorUnits = Math.round(
    (totalMinorUnits * STANDARD_SELLER_FEE.rateBasisPoints) /
      BASIS_POINTS_PER_WHOLE,
  )
  return {
    itemsMinorUnits,
    shippingMinorUnits,
    totalMinorUnits,
    percentageMinorUnits,
    feeMinorUnits: split.commissionMinorUnits,
    payoutMinorUnits: split.sellerTransferMinorUnits,
    isMinimumFee: split.commissionMinorUnits > percentageMinorUnits,
  }
}
