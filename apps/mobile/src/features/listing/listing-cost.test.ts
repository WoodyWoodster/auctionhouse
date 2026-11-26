import { Currency } from '@auctionhouse/domain'
import { describe, expect, it } from 'vitest'
import { hasShippingCost, totalLabel } from './listing-cost'

const PAID_SHIPPING = {
  priceMinorUnits: 21500,
  shippingMinorUnits: 1500,
  currency: Currency.USD,
}
const FREE_SHIPPING = { ...PAID_SHIPPING, shippingMinorUnits: 0 }

describe('listing cost', () => {
  it('adds shipping to the price for the total a buyer pays', () => {
    expect(totalLabel(PAID_SHIPPING)).toBe('$230.00 total')
  })

  it('keeps the price as the total when shipping is free', () => {
    expect(totalLabel(FREE_SHIPPING)).toBe('$215.00 total')
  })

  it('reports a shipping cost only when the buyer pays for shipping', () => {
    expect(hasShippingCost(PAID_SHIPPING)).toBe(true)
    expect(hasShippingCost(FREE_SHIPPING)).toBe(false)
  })
})
