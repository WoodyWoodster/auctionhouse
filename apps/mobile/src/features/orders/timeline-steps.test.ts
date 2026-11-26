import type { SubOrder } from '@auctionhouse/api-client'
import { SubOrderStatus } from '@auctionhouse/domain'
import { describe, expect, it } from 'vitest'
import { STEP_STATE } from '@/components/marketplace/purchase-progress'
import { timelineSteps } from './timeline-steps'

const SHIPPED_AT = '2026-11-22T09:00:00.000Z'
const DELIVERED_AT = '2026-11-25T16:30:00.000Z'

function subOrder(overrides: Partial<SubOrder>): SubOrder {
  return {
    id: 'sub-1',
    orderId: 'order-1',
    status: SubOrderStatus.Paid,
    itemsMinorUnits: 10_000,
    shippingMinorUnits: 500,
    commissionMinorUnits: 800,
    sellerTransferMinorUnits: 9_700,
    trackingNumber: null,
    shippedAt: null,
    deliveredAt: null,
    deliverySource: null,
    problemReportedAt: null,
    problemDescription: null,
    createdAt: '2026-11-20T09:00:00.000Z',
    ...overrides,
  }
}

function currentStep(overrides: Partial<SubOrder>): string | undefined {
  return timelineSteps(subOrder(overrides))?.find(
    (step) => step.state === STEP_STATE.current,
  )?.label
}

describe('timelineSteps', () => {
  it('walks a shipped package through four steps and dates only what has happened', () => {
    const steps = timelineSteps(
      subOrder({
        status: SubOrderStatus.Shipped,
        shippedAt: SHIPPED_AT,
        deliveredAt: DELIVERED_AT,
      }),
    )

    expect(steps).toEqual([
      { label: 'Paid and held', state: STEP_STATE.done, date: null },
      { label: 'Shipped', state: STEP_STATE.current, date: 'Nov 22, 2026' },
      { label: 'Delivered', state: STEP_STATE.upcoming, date: null },
      { label: 'Seller paid', state: STEP_STATE.upcoming, date: null },
    ])
  })

  it('does not say the seller is paid while the payout is still being sent', () => {
    expect(
      currentStep({ status: SubOrderStatus.PayingOut, deliveredAt: DELIVERED_AT }),
    ).toBe('Delivered')
    expect(
      currentStep({ status: SubOrderStatus.PaidOut, deliveredAt: DELIVERED_AT }),
    ).toBe('Seller paid')
  })

  it('keeps a reported package at the last step it reached', () => {
    expect(
      currentStep({ status: SubOrderStatus.ProblemReported, shippedAt: SHIPPED_AT }),
    ).toBe('Shipped')
    expect(
      currentStep({
        status: SubOrderStatus.ProblemReported,
        shippedAt: SHIPPED_AT,
        deliveredAt: DELIVERED_AT,
      }),
    ).toBe('Delivered')
  })

  it.each([
    SubOrderStatus.Pending,
    SubOrderStatus.Refunding,
    SubOrderStatus.Refunded,
    SubOrderStatus.Cancelled,
  ])('shows no timeline for a %s package', (status) => {
    expect(timelineSteps(subOrder({ status }))).toBeNull()
  })
})
