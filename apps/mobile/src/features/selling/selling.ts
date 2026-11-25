import {
  API_ERROR,
  API_PATH,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
  readSalesBody,
  readSellerListingsBody,
  TRACKING_LIMITS,
} from '@auctionhouse/api-client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api/client'
import { ignoreBody, unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'
import { useApiMutation } from '@/lib/query/use-api-mutation'

const SHIP_MESSAGES: ApiMessages = {
  [API_ERROR.subOrderWrongState]:
    'This sale is no longer waiting to be shipped. Its current status is shown above.',
  [API_ERROR.subOrderNotFound]: 'This sale could not be found.',
}

function describeShipFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, SHIP_MESSAGES)
}

export function validateTrackingNumber(value: string): string | null {
  const { length } = value.trim()
  if (length === 0) {
    return 'Enter the tracking number from your carrier.'
  }
  if (length < TRACKING_LIMITS.minLength) {
    return `Use at least ${TRACKING_LIMITS.minLength} characters.`
  }
  return length > TRACKING_LIMITS.maxLength
    ? `Use ${TRACKING_LIMITS.maxLength} characters or fewer.`
    : null
}

export function useSellerListings(enabled: boolean) {
  return useQuery({
    queryKey: QUERY_KEY.sellerListings,
    queryFn: async () =>
      unwrap(await api.get(API_PATH.sellerListings, readSellerListingsBody)),
    enabled,
  })
}

export function useSellerSales(enabled: boolean) {
  return useQuery({
    queryKey: QUERY_KEY.sellerSales,
    queryFn: async () => unwrap(await api.get(API_PATH.sellerSales, readSalesBody)),
    enabled,
  })
}

export function useShipSale(subOrderId: string) {
  const queryClient = useQueryClient()
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEY.sellerSales })
  return useApiMutation({
    request: (trackingNumber: string) =>
      api.post(API_PATH.shipSubOrder(subOrderId), { trackingNumber }, ignoreBody),
    describeFailure: describeShipFailure,
    onSuccess: refresh,
    onFailure: refresh,
  })
}
