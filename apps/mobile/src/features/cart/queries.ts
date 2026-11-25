import { API_PATH, type Cart, readCartBody } from '@auctionhouse/api-client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/use-auth'
import { api } from '@/lib/api/client'
import { unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'
import { useApiMutation } from '@/lib/query/use-api-mutation'
import {
  describeAddToCartFailure,
  describeRemoveFromCartFailure,
} from './cart-messages'

export function useCart() {
  const { isSignedIn } = useAuth()
  return useQuery({
    queryKey: QUERY_KEY.cart,
    queryFn: async () => unwrap(await api.get(API_PATH.cart, readCartBody)),
    enabled: isSignedIn,
  })
}

export function isInCart(cart: Cart | undefined, listingId: string): boolean {
  return (
    cart?.groups.some((group) =>
      group.items.some((item) => item.listing.id === listingId),
    ) ?? false
  )
}

export function useAddToCart() {
  const queryClient = useQueryClient()
  return useApiMutation({
    request: (listingId: string) =>
      api.post(API_PATH.cartItems, { listingId }, readCartBody),
    describeFailure: describeAddToCartFailure,
    onSuccess: (cart) => queryClient.setQueryData(QUERY_KEY.cart, cart),
  })
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient()
  return useApiMutation({
    request: (listingId: string) =>
      api.delete(API_PATH.cartItem(listingId), readCartBody),
    describeFailure: describeRemoveFromCartFailure,
    onSuccess: (cart) => queryClient.setQueryData(QUERY_KEY.cart, cart),
    onFailure: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY.cart }),
  })
}
