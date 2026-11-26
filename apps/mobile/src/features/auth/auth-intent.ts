export const AUTH_INTENT = {
  general: 'general',
  checkout: 'checkout',
  orders: 'orders',
  messages: 'messages',
  sell: 'sell',
} as const
export type AuthIntent = (typeof AUTH_INTENT)[keyof typeof AUTH_INTENT]

export interface AuthCopy {
  title: string
  reason: string
}

const INTENTS: readonly string[] = Object.values(AUTH_INTENT)

function isAuthIntent(value: string): value is AuthIntent {
  return INTENTS.includes(value)
}

export function readAuthIntent(value: string | string[] | undefined): AuthIntent {
  return typeof value === 'string' && isAuthIntent(value)
    ? value
    : AUTH_INTENT.general
}

export const SIGN_IN_COPY: Record<AuthIntent, AuthCopy> = {
  [AUTH_INTENT.general]: {
    title: 'Sign in',
    reason: 'Your cart, orders and messages are kept with your account.',
  },
  [AUTH_INTENT.checkout]: {
    title: 'Sign in to check out',
    reason:
      'Your cart is kept with your account, so it is the same on every device.',
  },
  [AUTH_INTENT.orders]: {
    title: 'Sign in to see your orders',
    reason: 'See what you bought, confirm delivery, or report a problem.',
  },
  [AUTH_INTENT.messages]: {
    title: 'Sign in to read your messages',
    reason: 'Conversations with buyers and sellers are kept with your account.',
  },
  [AUTH_INTENT.sell]: {
    title: 'Sign in to start selling',
    reason: 'Your shop, listings and sales are kept with your account.',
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
    reason: 'Your account keeps your cart and, once you have paid, your orders.',
  },
  [AUTH_INTENT.orders]: {
    title: 'Create an account to see your orders',
    reason: 'Everything you buy is kept with your account.',
  },
  [AUTH_INTENT.messages]: {
    title: 'Create an account to message sellers',
    reason:
      'Ask a seller a question before you buy. Replies arrive in your messages.',
  },
  [AUTH_INTENT.sell]: {
    title: 'Create an account to start selling',
    reason: 'Your shop, listings and sales are kept with your account.',
  },
}
