import { API_ERROR, API_PATH, readErrorCode } from '@auctionhouse/api-client'
import {
  postAsVisitor,
  sendCookiesToBrowser,
  visitorCookie,
} from './api.server'
import { CART_LINK_FAILURE, type CartLinkFailure } from './cart-link'
import { visitorCookies } from './visitor-cookies.server'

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
): Promise<CartLinkFailure[]> {
  const cookies = visitorCookies(visitorCookie())
  const failures: CartLinkFailure[] = []
  for (const listingId of listingIds) {
    if (!UUID_PATTERN.test(listingId)) {
      failures.push(CART_LINK_FAILURE.unavailable)
      continue
    }
    const outcome = await postAsVisitor(
      API_PATH.cartItems,
      { listingId },
      cookies.header(),
    )
    cookies.accept(outcome.setCookies)
    if (outcome.status >= SUCCESS_STATUS_LIMIT) {
      failures.push(
        FAILURE_BY_CODE[readErrorCode(outcome.body) ?? ''] ??
          CART_LINK_FAILURE.other,
      )
    }
  }
  sendCookiesToBrowser(cookies.issued())
  return failures
}
