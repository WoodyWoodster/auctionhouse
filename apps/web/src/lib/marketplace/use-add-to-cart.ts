import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { addToCart, describeAddToCartFailure } from './cart'
import { useApiAction } from './use-api-action'

interface AddToCartInput {
  listingId: string
  isInCart: boolean
}

export function useAddToCart({ listingId, isInCart }: AddToCartInput) {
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

  return {
    add: adding.run,
    cartLinkRef,
    isAdding: adding.isRunning,
    error: adding.error,
    announcement: wasJustAdded && isInCart ? 'Added to your cart.' : null,
  }
}
