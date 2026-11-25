import { SubOrderStatus } from '@auctionhouse/domain'
import {
  type ProgressStep,
  STEP_STATE,
} from '#/lib/progress'

const PAID_STEP: ProgressStep = { label: 'Paid', state: STEP_STATE.done }

const AWAITING_SHIPMENT: readonly ProgressStep[] = [
  PAID_STEP,
  { label: 'Seller is packing it', state: STEP_STATE.current },
  { label: 'Delivered', state: STEP_STATE.upcoming },
]

const IN_TRANSIT: readonly ProgressStep[] = [
  PAID_STEP,
  { label: 'Shipped', state: STEP_STATE.done },
  { label: 'On its way to you', state: STEP_STATE.current },
]

const ARRIVED: readonly ProgressStep[] = [
  PAID_STEP,
  { label: 'Shipped', state: STEP_STATE.done },
  { label: 'Delivered', state: STEP_STATE.done },
]

const PURCHASE_STEPS: Partial<Record<SubOrderStatus, readonly ProgressStep[]>> =
  {
    [SubOrderStatus.Paid]: AWAITING_SHIPMENT,
    [SubOrderStatus.Shipped]: IN_TRANSIT,
    [SubOrderStatus.Delivered]: ARRIVED,
    [SubOrderStatus.PayingOut]: ARRIVED,
    [SubOrderStatus.PaidOut]: ARRIVED,
  }

export function purchaseSteps(
  status: SubOrderStatus,
): readonly ProgressStep[] | null {
  return PURCHASE_STEPS[status] ?? null
}
