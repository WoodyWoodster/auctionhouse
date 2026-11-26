import { formatMoney } from '@auctionhouse/api-client'
import {
  AUTO_DELIVERY_DAYS,
  Currency,
  PROBLEM_WINDOW_DAYS,
} from '@auctionhouse/domain'
import {
  SELLER_FEE_PERCENT,
  STANDARD_SELLER_FEE,
} from '#/lib/marketplace/seller-fee'

export const SELLER_TERMS = {
  feePercent: `${SELLER_FEE_PERCENT}%`,
  feeMinimum: formatMoney(STANDARD_SELLER_FEE.minimumMinorUnits, Currency.USD),
  noCharge: formatMoney(0, Currency.USD),
  problemWindow: `${PROBLEM_WINDOW_DAYS} days`,
  autoDelivery: `${AUTO_DELIVERY_DAYS} days`,
} as const
