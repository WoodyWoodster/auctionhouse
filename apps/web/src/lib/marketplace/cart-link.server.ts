import { API_ERROR, HTTP_STATUS } from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'
import { postAsVisitor } from './api.server'
import { CART_LINK_FAILURE, type CartLinkFailure } from './cart-link'
import { readErrorCode } from '@auctionhouse/api-client'
import type { Authed } from '@auctionhouse/api-client'

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SUCCESS_STATUS_LIMIT = 300

const FAILURE_BY_CODE: Record<string, CartLinkFailure> = {
  [API_ERROR.listingNotFound]: CART_LINK_FAILURE.unavailable,
  [API_ERROR.ownListing]: CART_LINK_FAILURE.ownListing,
  [API_ERROR.cartFull]: CART_LINK_FAILURE.cartFull,
}

export async function addListingsToCart(
  listingIds: readonly string[],
): Promise<Authed<CartLinkFailure[]>> {
  const failures: CartLinkFailure[] = []
  for (const listingId of listingIds) {
    if (!UUID_PATTERN.test(listingId)) {
      failures.push(CART_LINK_FAILURE.unavailable)
      continue
    }
    const outcome = await postAsVisitor(API_PATH.cartItems, { listingId })
    if (outcome.status === HTTP_STATUS.unauthorized) {
      return { signedIn: false }
    }
    if (outcome.status >= SUCCESS_STATUS_LIMIT) {
      failures.push(
        FAILURE_BY_CODE[readErrorCode(outcome.body) ?? ''] ??
          CART_LINK_FAILURE.other,
      )
    }
  }
  return { signedIn: true, value: failures }
}
