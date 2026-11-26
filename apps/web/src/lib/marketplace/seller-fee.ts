import type { FeeRule } from '@auctionhouse/domain'

const BASIS_POINTS_PER_PERCENT = 100

export const STANDARD_SELLER_FEE: FeeRule = {
  rateBasisPoints: 700,
  minimumMinorUnits: 50,
}

export const SELLER_FEE_PERCENT =
  STANDARD_SELLER_FEE.rateBasisPoints / BASIS_POINTS_PER_PERCENT
