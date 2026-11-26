import { splitSubOrder } from '@auctionhouse/domain'
import { STANDARD_SELLER_FEE } from '#/lib/marketplace/seller-fee'

const BASIS_POINTS_PER_WHOLE = 10_000

export interface PayoutEstimate {
  itemMinorUnits: number
  shippingMinorUnits: number
  saleMinorUnits: number
  feeMinorUnits: number
  payoutMinorUnits: number
  isMinimumFee: boolean
}

export function estimatePayout(
  itemMinorUnits: number,
  shippingMinorUnits: number,
): PayoutEstimate {
  const saleMinorUnits = itemMinorUnits + shippingMinorUnits
  const split = splitSubOrder([
    { grossMinorUnits: saleMinorUnits, rule: STANDARD_SELLER_FEE },
  ])
  const percentageFee = Math.round(
    (saleMinorUnits * STANDARD_SELLER_FEE.rateBasisPoints) /
      BASIS_POINTS_PER_WHOLE,
  )
  return {
    itemMinorUnits,
    shippingMinorUnits,
    saleMinorUnits,
    feeMinorUnits: split.commissionMinorUnits,
    payoutMinorUnits: split.sellerTransferMinorUnits,
    isMinimumFee: split.commissionMinorUnits > percentageFee,
  }
}
