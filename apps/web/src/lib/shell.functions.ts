import { createServerFn } from '@tanstack/react-start'
import type { SessionUser } from '#/lib/auth/session'
import { loadSessionUser } from '#/lib/auth/session.server'
import {
  loadAccount,
  loadOwnSellerId,
} from '#/lib/marketplace/account.server'
import { API_PATH } from '@auctionhouse/api-client'
import { getPublic } from '#/lib/marketplace/api.server'
import { cartListingIds } from '#/lib/marketplace/cart'
import { loadCatalogue } from '#/lib/marketplace/catalogue.server'
import { loadVisitor } from '#/lib/marketplace/visitor.server'
import { readCartBody } from '@auctionhouse/api-client'
import type {
  Account,
  CartSnapshot,
  NavVertical,
  Visitor,
} from '@auctionhouse/api-client'

export interface Shell {
  user: SessionUser | null
  cart: CartSnapshot | null
  account: Account | null
  isSeller: boolean
  verticals: NavVertical[]
  visitor: Visitor | null
}

async function loadCartSnapshot(): Promise<CartSnapshot | null> {
  try {
    const cart = await getPublic(API_PATH.cart, readCartBody)
    return { itemCount: cart.itemCount, listingIds: cartListingIds(cart) }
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
    const [user, cart, verticals, visitor] = await Promise.all([
      loadSessionUser(),
      loadCartSnapshot(),
      loadNavVerticals(),
      loadVisitor(),
    ])
    const [account, ownSellerId] =
      user === null
        ? [null, null]
        : await Promise.all([loadAccount(), loadOwnSellerId()])
    return {
      user,
      cart,
      account,
      isSeller: ownSellerId !== null,
      verticals,
      visitor,
    }
  },
)
