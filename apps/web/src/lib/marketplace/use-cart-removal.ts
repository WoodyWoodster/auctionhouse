import { useState } from 'react'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import { cartListingIds } from './cart'
import type { Cart, CartItem } from '@auctionhouse/api-client'

interface RemovalFeedback {
  notice: string
  focusedListingId: string | null
  sequence: number
}

export function useCartRemoval(cart: Cart) {
  const heading = useFocusRequest<HTMLHeadingElement>()
  const [feedback, setFeedback] = useState<RemovalFeedback | null>(null)

  function handleRemoved(removed: CartItem, before: Cart) {
    const ids = cartListingIds(before)
    const index = ids.indexOf(removed.listing.id)
    const neighbour = ids[index + 1] ?? ids[index - 1] ?? null
    setFeedback((previous) => ({
      sequence: (previous?.sequence ?? 0) + 1,
      notice: `Removed ${removed.listing.title} from your cart.`,
      focusedListingId: neighbour,
    }))
    if (neighbour === null) {
      heading.requestFocus()
    }
  }

  return {
    headingRef: heading.targetRef,
    notice: feedback?.notice ?? null,
    focusRequestFor: (listingId: string): number | null =>
      feedback?.focusedListingId === listingId ? feedback.sequence : null,
    onRemoved: (removed: CartItem) => handleRemoved(removed, cart),
  }
}
