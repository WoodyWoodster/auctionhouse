import { authClient } from '@/lib/auth/auth-client'
import { API_BASE_URL } from '@/lib/config'
import { SESSION_TRANSPORT } from './cookie-header'
import { createApiClient } from './http'

const WEB = 'web'

export const sessionTransport =
  process.env.EXPO_OS === WEB
    ? SESSION_TRANSPORT.browserCookies
    : SESSION_TRANSPORT.cookieHeader

export const api = createApiClient({
  baseUrl: API_BASE_URL,
  sessionTransport,
  getCookie: () => authClient.getCookie(),
  fetch: (url, init) => fetch(url, init),
})
