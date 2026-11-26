import { formatDate, type SubOrder } from '@auctionhouse/api-client'
import { SubOrderStatus } from '@auctionhouse/domain'
import {
  type ProgressStep,
  STEP_STATE,
  type StepState,
} from '@/components/marketplace/purchase-progress'

export interface TimelineStep extends ProgressStep {
  date: string | null
}

const MILESTONE = { paid: 0, shipped: 1, delivered: 2, sellerPaid: 3 } as const
type Milestone = (typeof MILESTONE)[keyof typeof MILESTONE]

function reachedBeforeReport(subOrder: SubOrder): Milestone {
  if (subOrder.deliveredAt !== null) {
    return MILESTONE.delivered
  }
  return subOrder.shippedAt === null ? MILESTONE.paid : MILESTONE.shipped
}

const REACHED: Partial<Record<SubOrderStatus, (subOrder: SubOrder) => Milestone>> = {
  [SubOrderStatus.Paid]: () => MILESTONE.paid,
  [SubOrderStatus.Shipped]: () => MILESTONE.shipped,
  [SubOrderStatus.Delivered]: () => MILESTONE.delivered,
  [SubOrderStatus.PayingOut]: () => MILESTONE.delivered,
  [SubOrderStatus.PaidOut]: () => MILESTONE.sellerPaid,
  [SubOrderStatus.ProblemReported]: reachedBeforeReport,
}

function stateAt(index: number, reached: Milestone): StepState {
  if (index < reached) {
    return STEP_STATE.done
  }
  return index === reached ? STEP_STATE.current : STEP_STATE.upcoming
}

export function timelineSteps(subOrder: SubOrder): readonly TimelineStep[] | null {
  const reached = REACHED[subOrder.status]?.(subOrder)
  if (reached === undefined) {
    return null
  }
  const milestones: readonly { label: string; at: string | null }[] = [
    { label: 'Paid and held', at: null },
    { label: 'Shipped', at: subOrder.shippedAt },
    { label: 'Delivered', at: subOrder.deliveredAt },
    { label: 'Seller paid', at: null },
  ]
  return milestones.map(({ label, at }, index) => ({
    label,
    state: stateAt(index, reached),
    date: at === null || index > reached ? null : formatDate(at),
  }))
}
