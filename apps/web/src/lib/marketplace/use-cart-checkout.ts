import { useRouter } from '@tanstack/react-router'
import { checkOutCart, describeCartCheckoutFailure } from './cart'
import { useApiAction } from './use-api-action'

export function useCartCheckout() {
  const router = useRouter()
  return useApiAction({
    request: checkOutCart,
    describeFailure: describeCartCheckoutFailure,
    onSuccess: (url) => window.location.assign(url),
    onFailure: () => router.invalidate(),
    leavesPage: true,
  })
}

export type CartCheckout = ReturnType<typeof useCartCheckout>
