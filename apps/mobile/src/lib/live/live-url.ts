import { API_PATH } from '@auctionhouse/api-client'

const SECURE_HTTP = /^https:/i
const PLAIN_HTTP = /^http:/i

export function liveSocketUrl(baseUrl: string): string {
  const socketBase = SECURE_HTTP.test(baseUrl)
    ? baseUrl.replace(SECURE_HTTP, 'wss:')
    : baseUrl.replace(PLAIN_HTTP, 'ws:')
  return `${socketBase}${API_PATH.cartLive}`
}
