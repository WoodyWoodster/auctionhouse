import { API_ERROR } from '@auctionhouse/api-client'
import { describe, expect, it } from 'vitest'
import { SESSION_TRANSPORT } from './cookie-header'
import { ApiFailureError, createApiClient, failureOf, unwrap } from './http'

interface Sent {
  url: string
  init: RequestInit
}

function clientReplying(
  reply: () => Response | Promise<Response>,
  cookie: () => Promise<string> | string = () => 'session=abc',
) {
  const sent: Sent[] = []
  const client = createApiClient({
    baseUrl: 'https://example.test',
    sessionTransport: SESSION_TRANSPORT.cookieHeader,
    getCookie: cookie,
    fetch: async (url, init) => {
      sent.push({ url, init })
      return reply()
    },
  })
  return { client, sent }
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status })
}

const readCount = (body: unknown) => (body as { count: number }).count

describe('createApiClient', () => {
  it('returns the read value and sends the session cookie without ambient credentials', async () => {
    const { client, sent } = clientReplying(() => json({ count: 3 }))

    const result = await client.get('/api/cart', readCount)

    expect(result).toEqual({ ok: true, value: 3 })
    expect(sent[0]?.url).toBe('https://example.test/api/cart')
    expect(sent[0]?.init.credentials).toBe('omit')
    expect(sent[0]?.init.headers).toEqual({ Cookie: 'session=abc' })
    expect(sent[0]?.init.body).toBeUndefined()
  })

  it('sends a JSON body on post', async () => {
    const { client, sent } = clientReplying(() => json({ count: 1 }, 201))

    await client.post('/api/cart/items', { listingId: 'x' }, readCount)

    expect(sent[0]?.init.method).toBe('POST')
    expect(sent[0]?.init.body).toBe('{"listingId":"x"}')
    expect(sent[0]?.init.headers).toEqual({
      Cookie: 'session=abc',
      'content-type': 'application/json',
    })
  })

  it('maps an API error response to its status, code and details', async () => {
    const { client } = clientReplying(() =>
      json({ error: API_ERROR.cartFull, details: { max: 50 } }, 409),
    )

    const result = await client.post('/api/cart/items', {}, readCount)

    expect(result).toEqual({
      ok: false,
      failure: { status: 409, code: API_ERROR.cartFull, details: { max: 50 } },
    })
  })

  it('maps a non-JSON error response to a failure without a code', async () => {
    const { client } = clientReplying(
      () => new Response('<html>bad gateway</html>', { status: 502 }),
    )

    expect(await client.get('/api/cart', readCount)).toEqual({
      ok: false,
      failure: { status: 502, code: null, details: null },
    })
  })

  it('maps a network error to a failure with no status', async () => {
    const { client } = clientReplying(() => {
      throw new TypeError('Network request failed')
    })

    expect(await client.get('/api/cart', readCount)).toEqual({
      ok: false,
      failure: { status: null, code: null, details: null },
    })
  })

  it('maps a body the reader rejects to a failure that keeps the status', async () => {
    const { client } = clientReplying(() => json({ unexpected: true }))

    const result = await client.get('/api/cart', () => {
      throw new Error('malformed')
    })

    expect(result).toEqual({
      ok: false,
      failure: { status: 200, code: null, details: null },
    })
  })

  it('still sends the request, without a cookie, when the cookie store fails', async () => {
    const { client, sent } = clientReplying(
      () => json({ count: 0 }),
      () => Promise.reject(new Error('keychain locked')),
    )

    expect(await client.get('/api/catalogue', readCount)).toEqual({
      ok: true,
      value: 0,
    })
    expect(sent[0]?.init.headers).toEqual({})
  })
})

describe('unwrap', () => {
  it('throws a failure that failureOf recovers', () => {
    const failure = { status: 401, code: API_ERROR.notSignedIn, details: null }
    let thrown: unknown = null
    try {
      unwrap({ ok: false, failure })
    } catch (error) {
      thrown = error
    }

    expect(thrown).toBeInstanceOf(ApiFailureError)
    expect(failureOf(thrown)).toEqual(failure)
  })

  it('treats an unrelated error as a network failure', () => {
    expect(failureOf(new Error('boom'))).toEqual({
      status: null,
      code: null,
      details: null,
    })
  })
})
