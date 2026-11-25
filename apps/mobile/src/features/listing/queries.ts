import {
  API_PATH,
  readListingBody,
  readShopBody,
  readShopReviewsBody,
} from '@auctionhouse/api-client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api/client'
import { unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'

export function useListing(id: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEY.listing(id ?? ''),
    queryFn: async () =>
      unwrap(await api.get(API_PATH.listing(id ?? ''), readListingBody)),
    enabled: id !== undefined,
  })
}

export function useShop(id: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEY.shop(id ?? ''),
    queryFn: async () =>
      unwrap(await api.get(API_PATH.shop(id ?? ''), readShopBody)),
    enabled: id !== undefined,
  })
}

export function useShopReviews(id: string) {
  return useQuery({
    queryKey: QUERY_KEY.shopReviews(id),
    queryFn: async () =>
      unwrap(await api.get(API_PATH.shopReviews(id), readShopReviewsBody)),
  })
}
