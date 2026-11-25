import { APP_SCHEME } from '@auctionhouse/domain'
import { describe, expect, it } from 'vitest'
import {
  CHECKOUT_RETURN_URL,
  orderIdFromReturnUrl,
  readStartedCheckoutBody,
} from './return-url'

const ORDER_ID = '2fe04161-f453-454a-944d-d70051b1fe4c'

describe('orderIdFromReturnUrl', () => {
  it('reads the order id from the app return link', () => {
    expect(orderIdFromReturnUrl(`${APP_SCHEME}://orders/${ORDER_ID}`)).toBe(
      ORDER_ID,
    )
  })

  it('ignores a query string, fragment and trailing slash', () => {
    expect(
      orderIdFromReturnUrl(`${CHECKOUT_RETURN_URL}/${ORDER_ID}/?x=1#top`),
    ).toBe(ORDER_ID)
  })

  it.each([
    `${CHECKOUT_RETURN_URL}`,
    `${CHECKOUT_RETURN_URL}/`,
    `${CHECKOUT_RETURN_URL}/not-an-id`,
    `${CHECKOUT_RETURN_URL}/${ORDER_ID}/extra`,
    `${APP_SCHEME}://messages/${ORDER_ID}`,
    `https://orders/${ORDER_ID}`,
    `evil://orders/${ORDER_ID}`,
  ])('rejects %s', (url) => {
    expect(orderIdFromReturnUrl(url)).toBeNull()
  })
})

describe('readStartedCheckoutBody', () => {
  it('reads the order id and hosted payment page', () => {
    const body = { orderId: ORDER_ID, url: 'https://checkout.stripe.com/c/pay/x' }
    expect(readStartedCheckoutBody(body)).toEqual(body)
  })

  it.each([
    null,
    {},
    { orderId: ORDER_ID, url: 'http://checkout.stripe.com/x' },
    { orderId: ORDER_ID, url: `${APP_SCHEME}://orders/${ORDER_ID}` },
    { orderId: 'nope', url: 'https://checkout.stripe.com/x' },
  ])('rejects %j', (body) => {
    expect(() => readStartedCheckoutBody(body)).toThrow()
  })
})
