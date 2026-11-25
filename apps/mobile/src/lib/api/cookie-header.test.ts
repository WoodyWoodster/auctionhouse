import { describe, expect, it } from 'vitest'
import { SESSION_TRANSPORT, sessionRequest } from './cookie-header'

describe('sessionRequest', () => {
  it('sends the stored cookie in a Cookie header and omits ambient credentials', () => {
    expect(
      sessionRequest(SESSION_TRANSPORT.cookieHeader, 'a=1; b=2'),
    ).toEqual({ headers: { Cookie: 'a=1; b=2' }, credentials: 'omit' })
  })

  it('sends no Cookie header when signed out', () => {
    expect(sessionRequest(SESSION_TRANSPORT.cookieHeader, '  ')).toEqual({
      headers: {},
      credentials: 'omit',
    })
  })

  it('leaves cookies to the browser on the web target', () => {
    expect(
      sessionRequest(SESSION_TRANSPORT.browserCookies, 'a=1'),
    ).toEqual({ headers: {}, credentials: 'include' })
  })
})
