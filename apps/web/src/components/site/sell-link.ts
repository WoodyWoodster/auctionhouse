import { SITE } from '#/lib/site'

export function sellLinkLabel(isSeller: boolean): string {
  return isSeller ? 'Seller dashboard' : `Sell on ${SITE.name}`
}
