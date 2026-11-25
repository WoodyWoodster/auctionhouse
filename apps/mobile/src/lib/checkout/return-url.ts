import { APP_SCHEME, CheckoutReturn } from '@auctionhouse/domain'

const ORDERS_HOST = 'orders'
const SECURE_PREFIX = 'https://'
const ORDER_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const AFTER_PATH = /[?#].*$/

export const CHECKOUT_RETURN_TO = CheckoutReturn.App
export const CHECKOUT_RETURN_URL = `${APP_SCHEME}://${ORDERS_HOST}`

export interface StartedCheckout {
  orderId: string
  url: string
}

export function orderIdFromReturnUrl(url: string): string | null {
  const prefix = `${CHECKOUT_RETURN_URL}/`
  if (!url.toLowerCase().startsWith(prefix)) {
    return null
  }
  const [orderId = '', ...rest] = url
    .slice(prefix.length)
    .replace(AFTER_PATH, '')
    .split('/')
    .filter((segment) => segment !== '')
  return rest.length === 0 && ORDER_ID_PATTERN.test(orderId)
    ? orderId.toLowerCase()
    : null
}

export function readStartedCheckoutBody(body: unknown): StartedCheckout {
  if (typeof body !== 'object' || body === null) {
    throw new TypeError('checkout response is not an object')
  }
  const { orderId, url } = body as { orderId?: unknown; url?: unknown }
  if (
    typeof orderId !== 'string' ||
    !ORDER_ID_PATTERN.test(orderId) ||
    typeof url !== 'string' ||
    !url.startsWith(SECURE_PREFIX)
  ) {
    throw new TypeError('checkout response has an unexpected shape')
  }
  return { orderId, url }
}
