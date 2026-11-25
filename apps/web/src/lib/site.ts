export const SITE = {
  name: 'Auctionhouse',
  description:
    'Handmade goods, fashion and music gear from independent sellers, in one cart.',
} as const

export const ROUTES = {
  home: '/',
  signIn: '/sign-in',
  signUp: '/sign-up',
} as const

export function pageTitle(page: string) {
  return `${page} | ${SITE.name}`
}
