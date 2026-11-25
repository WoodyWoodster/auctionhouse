import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { signInSearch } from '#/lib/auth/redirect'
import { ROUTES } from '#/lib/site'
import { addToCart, describeAddToCartFailure } from './cart'
import { useApiAction } from './use-api-action'

interface AddToCartInput {
  listingId: string
  isSignedIn: boolean
  isInCart: boolean
}

export function useAddToCart({ listingId, isSignedIn, isInCart }: AddToCartInput) {
  const router = useRouter()
  const [wasJustAdded, setWasJustAdded] = useState(false)
  const cartLinkRef = useRef<HTMLAnchorElement>(null)
  const adding = useApiAction({
    request: () => addToCart(listingId),
    describeFailure: describeAddToCartFailure,
    onSuccess: async () => {
      await router.invalidate()
      setWasJustAdded(true)
    },
  })

  useEffect(() => {
    if (wasJustAdded && isInCart) {
      cartLinkRef.current?.focus()
    }
  }, [wasJustAdded, isInCart])

  async function add() {
    if (!isSignedIn) {
      await router.navigate({
        to: ROUTES.signIn,
        search: signInSearch(router.state.location.href),
      })
      return
    }
    await adding.run()
  }

  return {
    add,
    cartLinkRef,
    isAdding: adding.isRunning,
    error: adding.error,
    announcement: wasJustAdded && isInCart ? 'Added to your cart.' : null,
  }
}
