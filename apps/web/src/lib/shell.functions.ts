import { createServerFn } from '@tanstack/react-start'
import { type SessionUser, getSessionUser } from '#/lib/auth/session.functions'
import { API_PATH } from '#/lib/marketplace/api-paths'
import { getAuthed } from '#/lib/marketplace/api.server'
import { cartListingIds } from '#/lib/marketplace/cart'
import { readCartBody } from '#/lib/marketplace/read'
import type { CartSnapshot } from '#/lib/marketplace/types'

export interface Shell {
  user: SessionUser | null
  cart: CartSnapshot | null
}

async function loadCartSnapshot(): Promise<CartSnapshot | null> {
  try {
    const cart = await getAuthed(API_PATH.cart, readCartBody)
    return cart.signedIn
      ? {
          itemCount: cart.value.itemCount,
          listingIds: cartListingIds(cart.value),
        }
      : null
  } catch {
    return null
  }
}

export const getShell = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Shell> => {
    const user = await getSessionUser()
    return { user, cart: user === null ? null : await loadCartSnapshot() }
  },
)
