import { Currency, TraderStatus } from '@auctionhouse/domain'
import { describe, expect, it } from 'vitest'
import {
  MalformedResponseError,
  readSellerBody,
  readSellersInDebtBody,
} from './read'

const seller = {
  id: 'seller-1',
  displayName: 'Kiln and Clay',
  traderStatus: TraderStatus.Private,
  stripeAccountId: 'acct_1',
  transfersActive: true,
}
const debt = { currency: Currency.USD, owedMinorUnits: 3534 }

describe('readSellerBody', () => {
  it('reads what the seller owes alongside the seller', () => {
    expect(readSellerBody({ seller, debts: [debt] })?.debts).toEqual([debt])
    expect(readSellerBody({ seller, debts: [] })?.debts).toEqual([])
  })

  it('reads no seller for someone who has not opened a shop', () => {
    expect(readSellerBody({ seller: null, debts: [] })).toBeNull()
  })

  it('rejects a debt that is not a whole number of minor units', () => {
    const fractional = { ...debt, owedMinorUnits: 35.34 }

    expect(() => readSellerBody({ seller, debts: [fractional] })).toThrow(
      MalformedResponseError,
    )
  })
})

describe('readSellersInDebtBody', () => {
  it('reads each seller with the amount owed and when it last changed', () => {
    const row = {
      ...debt,
      sellerId: 'seller-1',
      sellerName: 'Kiln and Clay',
      lastChangedAt: '2026-11-25T16:02:00.000Z',
    }

    expect(readSellersInDebtBody({ debts: [row] })).toEqual([row])
  })
})
