export const SITE = {
  name: 'Krimsy',
  tagline: 'One-of-a-kind finds from independent sellers, with one checkout.',
  description:
    'One-of-a-kind finds from independent sellers, with one checkout. Vintage, handmade and secondhand, all in one cart.',
} as const

export const BRAND_ASSET = {
  favicon: '/favicon.svg',
  touchIcon: '/apple-touch-icon.png',
  themeColor: '#ffffff',
} as const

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
  help: '/help',
  fees: '/fees',
  buyerProtection: '/buyer-protection',
  prohibitedItems: '/prohibited-items',
  terms: '/terms',
  privacy: '/privacy',
} as const

export function listingPath(id: string): string {
  return `/listings/${encodeURIComponent(id)}`
}

export function pageTitle(page: string) {
  return `${page} | ${SITE.name}`
}
