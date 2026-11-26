import { SELLER_TERMS } from '#/components/sell-landing/seller-terms'
import { safeReturnPath } from '#/lib/auth/redirect'
import { ROUTES } from '#/lib/site'

export const AUTH_INTENT = {
  general: 'general',
  checkout: 'checkout',
  sell: 'sell',
  messages: 'messages',
  orders: 'orders',
  listing: 'listing',
} as const
export type AuthIntent = (typeof AUTH_INTENT)[keyof typeof AUTH_INTENT]

export interface AuthCopy {
  title: string
  reason: string
}

const LISTINGS_ROOT = '/listings'
const PATH_SEPARATOR = '/'
const QUERY_OR_HASH = /[?#]/

const INTENT_BY_ROOT: readonly (readonly [string, AuthIntent])[] = [
  [ROUTES.cart, AUTH_INTENT.checkout],
  [ROUTES.sell, AUTH_INTENT.sell],
  [ROUTES.messages, AUTH_INTENT.messages],
  [ROUTES.orders, AUTH_INTENT.orders],
  [LISTINGS_ROOT, AUTH_INTENT.listing],
]

const BACK_TO_LISTING =
  'You will go straight back to the listing you were looking at.'

export function authIntent(returnTo: string | undefined): AuthIntent {
  const path = safeReturnPath(returnTo)?.split(QUERY_OR_HASH)[0]
  if (path === undefined) {
    return AUTH_INTENT.general
  }
  const match = INTENT_BY_ROOT.find(
    ([root]) => path === root || path.startsWith(`${root}${PATH_SEPARATOR}`),
  )
  return match === undefined ? AUTH_INTENT.general : match[1]
}

export const SIGN_IN_COPY: Record<AuthIntent, AuthCopy> = {
  [AUTH_INTENT.general]: {
    title: 'Sign in',
    reason: 'Your cart, orders and messages are kept with your account.',
  },
  [AUTH_INTENT.checkout]: {
    title: 'Sign in to check out',
    reason:
      'Your cart comes with you, and you can follow your order from your account.',
  },
  [AUTH_INTENT.sell]: {
    title: 'Sign in to sell on Krimsy',
    reason: 'Your shop, listings and sales are kept with your account.',
  },
  [AUTH_INTENT.messages]: {
    title: 'Sign in to read your messages',
    reason: 'Conversations with buyers and sellers are kept with your account.',
  },
  [AUTH_INTENT.orders]: {
    title: 'Sign in to see your orders',
    reason: 'See what you bought, confirm delivery, or report a problem.',
  },
  [AUTH_INTENT.listing]: {
    title: 'Sign in to continue',
    reason: BACK_TO_LISTING,
  },
}

export const SIGN_UP_COPY: Record<AuthIntent, AuthCopy> = {
  [AUTH_INTENT.general]: {
    title: 'Create your account',
    reason:
      'One account for buying and selling. It keeps your cart, orders and messages in one place.',
  },
  [AUTH_INTENT.checkout]: {
    title: 'Create an account to check out',
    reason:
      'Your cart comes with you, and you can follow your order from your account.',
  },
  [AUTH_INTENT.sell]: {
    title: 'Create an account to start selling',
    reason: `Listing is free. The fee is ${SELLER_TERMS.feePercent} of the sale, charged only when an item sells.`,
  },
  [AUTH_INTENT.messages]: {
    title: 'Create an account to message sellers',
    reason: 'Ask a seller a question before you buy. Replies arrive in your messages.',
  },
  [AUTH_INTENT.orders]: {
    title: 'Create an account to see your orders',
    reason: 'Everything you buy is kept on your orders page.',
  },
  [AUTH_INTENT.listing]: {
    title: 'Create an account to continue',
    reason: BACK_TO_LISTING,
  },
}
