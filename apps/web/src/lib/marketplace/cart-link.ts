import { MAX_CART_LINES } from '@auctionhouse/domain'

export const CART_LINK_LISTING_PARAM = 'listing'
export const CART_LINK_NOT_ADDED_PARAM = 'not_added'

export const CART_LINK_FAILURE = {
  unavailable: 'unavailable',
  ownListing: 'own',
  cartFull: 'full',
  other: 'failed',
} as const
export type CartLinkFailure =
  (typeof CART_LINK_FAILURE)[keyof typeof CART_LINK_FAILURE]

export interface CartLinkSearch {
  listing: string[]
}

export interface CartNoticeSearch {
  not_added?: CartLinkFailure[]
}

const FAILURE_REASON: Record<CartLinkFailure, (count: number) => string> = {
  [CART_LINK_FAILURE.unavailable]: (count) =>
    count === 1
      ? '1 is no longer for sale'
      : `${count} are no longer for sale`,
  [CART_LINK_FAILURE.ownListing]: (count) =>
    count === 1 ? '1 is your own listing' : `${count} are your own listings`,
  [CART_LINK_FAILURE.cartFull]: (count) =>
    `${count} did not fit, because a cart holds up to ${MAX_CART_LINES} items`,
  [CART_LINK_FAILURE.other]: (count) =>
    count === 1
      ? '1 could not be added right now'
      : `${count} could not be added right now`,
}

function texts(raw: unknown): string[] {
  return (Array.isArray(raw) ? raw : [raw]).filter(
    (item): item is string => typeof item === 'string' && item !== '',
  )
}

export function readCartLinkSearch(raw: Record<string, unknown>): CartLinkSearch {
  return {
    listing: [...new Set(texts(raw[CART_LINK_LISTING_PARAM]))].slice(
      0,
      MAX_CART_LINES,
    ),
  }
}

export function readCartNoticeSearch(
  raw: Record<string, unknown>,
): CartNoticeSearch {
  const known = Object.values(CART_LINK_FAILURE)
  const failures = texts(raw[CART_LINK_NOT_ADDED_PARAM])
    .flatMap((item) => known.filter((failure) => failure === item))
    .slice(0, MAX_CART_LINES)
  return failures.length === 0 ? {} : { not_added: failures }
}

export function describeCartLinkFailures(
  failures: readonly CartLinkFailure[],
): string | null {
  if (failures.length === 0) {
    return null
  }
  const reasons = Object.values(CART_LINK_FAILURE).flatMap((failure) => {
    const count = failures.filter((item) => item === failure).length
    return count === 0 ? [] : [FAILURE_REASON[failure](count)]
  })
  const subject =
    failures.length === 1
      ? '1 item from your link was not added to your cart'
      : `${failures.length} items from your link were not added to your cart`
  return `${subject}: ${reasons.join('; ')}.`
}
