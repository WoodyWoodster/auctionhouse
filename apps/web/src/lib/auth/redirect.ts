import { redirect } from '@tanstack/react-router'
import type { Authed } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

const PATH_PREFIX = '/'
const UNSAFE_SECOND_CHARACTERS = ['/', '\\']
const SERVER_BASE_ORIGIN = 'http://same-origin.invalid'

export interface AuthSearch {
  redirect?: string
}

function baseOrigin(): string {
  return typeof window === 'undefined'
    ? SERVER_BASE_ORIGIN
    : window.location.origin
}

export function safeReturnPath(value: unknown): string | null {
  if (
    typeof value !== 'string' ||
    !value.startsWith(PATH_PREFIX) ||
    UNSAFE_SECOND_CHARACTERS.includes(value.charAt(1))
  ) {
    return null
  }
  const base = baseOrigin()
  if (!URL.canParse(value, base)) {
    return null
  }
  const resolved = new URL(value, base)
  if (resolved.origin !== base) {
    return null
  }
  return `${resolved.pathname}${resolved.search}${resolved.hash}`
}

export function signInSearch(returnTo: string | undefined): AuthSearch {
  const path = safeReturnPath(returnTo)
  return path === null ? {} : { redirect: path }
}

export function validateAuthSearch(search: Record<string, unknown>): AuthSearch {
  return signInSearch(
    typeof search.redirect === 'string' ? search.redirect : undefined,
  )
}

export function requireSignedIn<Value>(
  result: Authed<Value>,
  returnTo: string,
): Value {
  if (!result.signedIn) {
    throw redirect({ to: ROUTES.signIn, search: signInSearch(returnTo) })
  }
  return result.value
}
