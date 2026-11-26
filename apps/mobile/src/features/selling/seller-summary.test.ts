import type { Sale, SellerListing } from '@auctionhouse/api-client'
import {
  Currency,
  ListingCondition,
  ListingStatus,
  SubOrderStatus,
} from '@auctionhouse/domain'
import { describe, expect, it } from 'vitest'
import { listingsSummary, salesSummary } from './seller-summary'

function listing(status: ListingStatus): SellerListing {
  return {
    id: `listing-${status}`,
    sellerId: 'seller',
    title: 'Cast iron skillet',
    description: '',
    verticalId: 'home',
    categoryId: 'home/kitchen',
    condition: ListingCondition.Used,
    conditionGrade: 'good',
    attributes: {},
    status,
    currency: Currency.USD,
    priceMinorUnits: 5200,
    shippingMinorUnits: 1300,
    quantity: 1,
    images: [],
    removalReason: null,
  }
}

function sale(status: SubOrderStatus): Sale {
  return {
    subOrder: {
      id: `sub-order-${status}`,
      orderId: 'order',
      status,
      itemsMinorUnits: 5200,
      shippingMinorUnits: 1300,
      commissionMinorUnits: 364,
      sellerTransferMinorUnits: 6136,
      trackingNumber: null,
      shippedAt: null,
      deliveredAt: null,
      deliverySource: null,
      problemReportedAt: null,
      problemDescription: null,
      createdAt: '2026-11-26T10:00:00.000Z',
    },
    lines: [],
    shipTo: null,
  }
}

describe('listingsSummary', () => {
  it('says so when there are no listings', () => {
    expect(listingsSummary([])).toBe('No listings yet')
  })

  it('counts each status that has listings and leaves out the rest', () => {
    expect(
      listingsSummary([
        listing(ListingStatus.Active),
        listing(ListingStatus.Active),
        listing(ListingStatus.Draft),
        listing(ListingStatus.Removed),
      ]),
    ).toBe('2 on sale · 1 draft · 1 removed')
  })

  it('uses the plural for several drafts', () => {
    expect(
      listingsSummary([listing(ListingStatus.Draft), listing(ListingStatus.Draft)]),
    ).toBe('2 drafts')
  })
})

describe('salesSummary', () => {
  it('says so when there are no sales', () => {
    expect(salesSummary([])).toBe('No sales yet')
  })

  it('counts sales waiting to ship and sales on hold', () => {
    expect(
      salesSummary([
        sale(SubOrderStatus.Paid),
        sale(SubOrderStatus.Paid),
        sale(SubOrderStatus.ProblemReported),
        sale(SubOrderStatus.PaidOut),
      ]),
    ).toBe('4 sales · 2 to ship · 1 on hold')
  })

  it('says when nothing is waiting to ship', () => {
    expect(salesSummary([sale(SubOrderStatus.Shipped)])).toBe(
      '1 sale · nothing to ship',
    )
  })
})
