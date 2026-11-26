import type { Shop } from '@auctionhouse/api-client'
import { Region, TraderStatus } from '@auctionhouse/domain'
import { describe, expect, it } from 'vitest'
import { basedInLabel, joinedMonth, sellerKindLabel } from './seller-facts'

function shop(overrides: Partial<Shop> = {}): Shop {
  return {
    id: 'shop',
    displayName: 'Second Spin Audio',
    region: Region.US,
    traderStatus: TraderStatus.Private,
    createdAt: '2026-11-26T04:07:34.031Z',
    reviews: { count: 0, average: null },
    ...overrides,
  }
}

describe('seller facts', () => {
  it('names private and business sellers', () => {
    expect(sellerKindLabel(shop())).toBe('Private seller')
    expect(sellerKindLabel(shop({ traderStatus: TraderStatus.Trader }))).toBe(
      'Business seller',
    )
  })

  it('says where the seller is based', () => {
    expect(basedInLabel(shop({ region: Region.UK }))).toBe(
      'Based in United Kingdom',
    )
  })

  it('gives the joining month in UTC, whatever the device time zone', () => {
    expect(joinedMonth(shop({ createdAt: '2026-11-01T00:30:00.000Z' }))).toBe(
      'Nov 2026',
    )
    expect(joinedMonth(shop({ createdAt: '2026-10-31T23:30:00.000Z' }))).toBe(
      'Oct 2026',
    )
  })
})
