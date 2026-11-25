import {
  API_PATH,
  readOrderDetailsBody,
  readOrdersBody,
  readReviewedSubOrderIdsBody,
  type SubOrder,
} from '@auctionhouse/api-client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/use-auth'
import { api } from '@/lib/api/client'
import { ignoreBody, unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'
import { useApiMutation } from '@/lib/query/use-api-mutation'
import {
  canReview,
  describeConfirmFailure,
  describeProblemFailure,
  describeReviewFailure,
  MAX_REVIEWED_QUERY_IDS,
  REVIEWED_QUERY_PARAM,
} from './order-rules'

export function useOrders() {
  const { isSignedIn } = useAuth()
  return useQuery({
    queryKey: QUERY_KEY.orders,
    queryFn: async () => unwrap(await api.get(API_PATH.orders, readOrdersBody)),
    enabled: isSignedIn,
  })
}

export function useOrder(id: string) {
  const { isSignedIn } = useAuth()
  return useQuery({
    queryKey: QUERY_KEY.order(id),
    queryFn: async () =>
      unwrap(await api.get(API_PATH.order(id), readOrderDetailsBody)),
    enabled: isSignedIn,
  })
}

export function useReviewedSubOrderIds(subOrders: readonly SubOrder[]) {
  const ids = subOrders
    .filter(canReview)
    .slice(0, MAX_REVIEWED_QUERY_IDS)
    .map((subOrder) => subOrder.id)
  return useQuery({
    queryKey: QUERY_KEY.reviewed(ids),
    queryFn: async () =>
      unwrap(
        await api.get(
          API_PATH.reviewsMine(
            new URLSearchParams(ids.map((id) => [REVIEWED_QUERY_PARAM, id])),
          ),
          readReviewedSubOrderIdsBody,
        ),
      ),
    enabled: ids.length > 0,
  })
}

function useOrderRefresh(orderId: string) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: QUERY_KEY.order(orderId) }),
      queryClient.invalidateQueries({ queryKey: QUERY_KEY.orders }),
    ])
}

export function useConfirmDelivery(orderId: string) {
  const refresh = useOrderRefresh(orderId)
  return useApiMutation({
    request: (subOrderId: string) =>
      api.post(API_PATH.confirmDelivery(subOrderId), undefined, ignoreBody),
    describeFailure: describeConfirmFailure,
    onSuccess: async () => {
      await refresh()
    },
    onFailure: async () => {
      await refresh()
    },
  })
}

export function useReportProblem(orderId: string, subOrderId: string) {
  const refresh = useOrderRefresh(orderId)
  return useApiMutation({
    request: (description: string) =>
      api.post(API_PATH.reportProblem(subOrderId), { description }, ignoreBody),
    describeFailure: describeProblemFailure,
    onSuccess: async () => {
      await refresh()
    },
  })
}

export interface NewReview {
  rating: number
  body: string
}

export function useLeaveReview(subOrderId: string) {
  const queryClient = useQueryClient()
  return useApiMutation({
    request: (review: NewReview) =>
      api.post(API_PATH.reviewSubOrder(subOrderId), review, ignoreBody),
    describeFailure: describeReviewFailure,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [...QUERY_KEY.private, 'reviewed'] }),
  })
}
