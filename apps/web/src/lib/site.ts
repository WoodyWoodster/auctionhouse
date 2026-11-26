export const SITE = {
  name: 'Krimsy',
  description:
    'A marketplace for independent sellers. Fill one cart from as many shops as you like and pay once.',
} as const

export const DEPARTMENTS_ANCHOR = 'departments'

export const ROUTES = {
  home: '/',
  signIn: '/sign-in',
  signUp: '/sign-up',
  listing: '/listings/$id',
  category: '/c/$',
  search: '/search',
  shop: '/shop/$id',
  cart: '/cart',
  cartAdd: '/cart/add',
  sell: '/sell',
  sellOrders: '/sell/orders',
  sellOnboarding: '/sell/onboarding',
  sellOnboardingComplete: '/sell/onboarding/complete',
  orders: '/orders',
  order: '/orders/$id',
  messages: '/messages',
  conversation: '/messages/$id',
  admin: '/admin',
} as const

export function listingPath(id: string): string {
  return `/listings/${encodeURIComponent(id)}`
}

export function pageTitle(page: string) {
  return `${page} | ${SITE.name}`
}
