import {
  API_PATH,
  readAccountBody,
  readSellerBody,
} from '@auctionhouse/api-client'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/use-auth'
import { api } from '@/lib/api/client'
import { unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'

export function useAccount() {
  const { isSignedIn } = useAuth()
  return useQuery({
    queryKey: QUERY_KEY.account,
    queryFn: async () => unwrap(await api.get(API_PATH.account, readAccountBody)),
    enabled: isSignedIn,
  })
}

export function useSeller() {
  const { isSignedIn } = useAuth()
  return useQuery({
    queryKey: QUERY_KEY.seller,
    queryFn: async () => unwrap(await api.get(API_PATH.seller, readSellerBody)),
    enabled: isSignedIn,
  })
}
