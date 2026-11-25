export const COOKIE_HEADER = 'Cookie'

export const CREDENTIALS = { omit: 'omit', include: 'include' } as const
export type CredentialsMode = (typeof CREDENTIALS)[keyof typeof CREDENTIALS]

export const SESSION_TRANSPORT = {
  cookieHeader: 'cookie_header',
  browserCookies: 'browser_cookies',
} as const
export type SessionTransport =
  (typeof SESSION_TRANSPORT)[keyof typeof SESSION_TRANSPORT]

export interface SessionRequest {
  headers: Record<string, string>
  credentials: CredentialsMode
}

export function sessionRequest(
  transport: SessionTransport,
  cookie: string,
): SessionRequest {
  if (transport === SESSION_TRANSPORT.browserCookies) {
    return { headers: {}, credentials: CREDENTIALS.include }
  }
  const value = cookie.trim()
  return {
    headers: value === '' ? {} : { [COOKIE_HEADER]: value },
    credentials: CREDENTIALS.omit,
  }
}
