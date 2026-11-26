import { useRouter } from '@tanstack/react-router'
import type { ApiFailure } from '@auctionhouse/api-client'
import { signInSearch } from '#/lib/auth/redirect'
import { ROUTES } from '#/lib/site'
import {
  checkOutCart,
  describeCartCheckoutFailure,
  isSignedOutFailure,
} from './cart'
import { useApiAction } from './use-api-action'

export function useCartCheckout(isSignedIn: boolean) {
  const router = useRouter()

  async function signInToCheckOut() {
    await router.navigate({
      to: ROUTES.signIn,
      search: signInSearch(ROUTES.cart),
    })
  }

  async function recover(failure: ApiFailure) {
    await router.invalidate()
    if (isSignedOutFailure(failure)) {
      await signInToCheckOut()
    }
  }

  const checkout = useApiAction({
    request: checkOutCart,
    describeFailure: describeCartCheckoutFailure,
    onSuccess: (url) => window.location.assign(url),
    onFailure: recover,
    leavesPage: true,
  })

  return {
    isRunning: checkout.isRunning,
    error: checkout.error,
    run: isSignedIn ? checkout.run : signInToCheckOut,
  }
}

export type CartCheckout = ReturnType<typeof useCartCheckout>
