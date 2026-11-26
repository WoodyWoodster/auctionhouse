import { useRouter } from '@tanstack/react-router'
import { ROUTES } from '#/lib/site'
import { addToCart, describeAddToCartFailure } from './cart'
import { describeCheckoutFailure, startCheckout } from './checkout'
import { useApiAction } from './use-api-action'

const RUNNING_LABEL = {
  checkout: 'Opening secure checkout…',
  cart: 'Opening your cart…',
} as const

export function useBuyNow(listingId: string, isSignedIn: boolean) {
  const router = useRouter()
  const checkout = useApiAction({
    request: () => startCheckout(listingId),
    describeFailure: describeCheckoutFailure,
    onSuccess: (url) => window.location.assign(url),
    leavesPage: true,
  })
  const viaCart = useApiAction({
    request: () => addToCart(listingId),
    describeFailure: describeAddToCartFailure,
    onSuccess: async () => {
      await router.invalidate()
      await router.navigate({ to: ROUTES.cart })
    },
    leavesPage: true,
  })
  const action = isSignedIn ? checkout : viaCart

  return {
    buy: action.run,
    isRunning: action.isRunning,
    error: action.error,
    runningLabel: isSignedIn ? RUNNING_LABEL.checkout : RUNNING_LABEL.cart,
  }
}
