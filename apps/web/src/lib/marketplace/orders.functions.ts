import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from '@auctionhouse/api-client'
import { findAuthed, getAuthed } from './api.server'
import {
  readOrderDetailsBody,
  readOrdersBody,
  readReviewedSubOrderIdsBody,
} from '@auctionhouse/api-client'
import { canReview } from './reviews'
import type { Authed, Order, OrderPage, SubOrder } from '@auctionhouse/api-client'

const REVIEWED_QUERY = { param: 'subOrderId', maxIds: 50 } as const

async function loadReviewedSubOrderIds(
  subOrders: readonly SubOrder[],
): Promise<string[]> {
  const reviewable = subOrders.filter(canReview).slice(0, REVIEWED_QUERY.maxIds)
  if (reviewable.length === 0) {
    return []
  }
  const query = new URLSearchParams(
    reviewable.map((subOrder) => [REVIEWED_QUERY.param, subOrder.id]),
  )
  try {
    const reviewed = await getAuthed(
      API_PATH.reviewsMine(query),
      readReviewedSubOrderIdsBody,
    )
    return reviewed.signedIn ? reviewed.value : []
  } catch {
    return []
  }
}

export const getOrders = createServerFn({ method: 'GET' }).handler(
  (): Promise<Authed<Order[]>> => getAuthed(API_PATH.orders, readOrdersBody),
)

export const getOrder = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(async ({ data }): Promise<Authed<OrderPage | null>> => {
    const found = await findAuthed(API_PATH.order(data), readOrderDetailsBody)
    if (!found.signedIn) {
      return found
    }
    if (found.value === null) {
      return { signedIn: true, value: null }
    }
    return {
      signedIn: true,
      value: {
        ...found.value,
        reviewedSubOrderIds: await loadReviewedSubOrderIds(
          found.value.subOrders,
        ),
      },
    }
  })
