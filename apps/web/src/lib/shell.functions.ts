import { createServerFn } from '@tanstack/react-start'
import type { SessionUser } from '#/lib/auth/session'
import { loadSessionUser } from '#/lib/auth/session.server'
import { loadAccount } from '#/lib/marketplace/account.server'
import { API_PATH } from '#/lib/marketplace/api-paths'
import { getAuthed } from '#/lib/marketplace/api.server'
import { cartListingIds } from '#/lib/marketplace/cart'
import { loadCatalogue } from '#/lib/marketplace/catalogue.server'
import { readCartBody } from '#/lib/marketplace/read'
import type {
  Account,
  CartSnapshot,
  NavVertical,
} from '#/lib/marketplace/types'

export interface Shell {
  user: SessionUser | null
  cart: CartSnapshot | null
  account: Account | null
  verticals: NavVertical[]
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

async function loadNavVerticals(): Promise<NavVertical[]> {
  try {
    const { verticals } = await loadCatalogue()
    return verticals.map(({ id, name }) => ({ id, name }))
  } catch {
    return []
  }
}

export const getShell = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Shell> => {
    const [user, verticals] = await Promise.all([
      loadSessionUser(),
      loadNavVerticals(),
    ])
    const [cart, account] =
      user === null
        ? [null, null]
        : await Promise.all([loadCartSnapshot(), loadAccount()])
    return { user, cart, account, verticals }
  },
)
