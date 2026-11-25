import { createServerFn } from '@tanstack/react-start'
import {
  appendResponseHeader,
  getRequest,
} from '@tanstack/react-start/server'
import { env } from 'cloudflare:workers'

const SESSION_ENDPOINT = '/api/auth/get-session'
const HEADER = { cookie: 'cookie', setCookie: 'set-cookie' } as const

export interface SessionUser {
  id: string
  name: string
  email: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readSessionUser(body: unknown): SessionUser | null {
  if (!isRecord(body) || !isRecord(body.user)) {
    return null
  }
  const { id, name, email } = body.user
  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    typeof email !== 'string'
  ) {
    return null
  }
  return { id, name, email }
}

export const getSessionUser = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SessionUser | null> => {
    const request = getRequest()
    const cookie = request.headers.get(HEADER.cookie)
    if (cookie === null) {
      return null
    }
    const response = await env.API.fetch(
      new URL(SESSION_ENDPOINT, request.url),
      { headers: { [HEADER.cookie]: cookie } },
    )
    if (!response.ok) {
      return null
    }
    for (const value of response.headers.getSetCookie()) {
      appendResponseHeader(HEADER.setCookie, value)
    }
    return readSessionUser(await response.json())
  },
)
