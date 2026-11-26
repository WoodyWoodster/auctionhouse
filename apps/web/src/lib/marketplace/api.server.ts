import { getRequest } from '@tanstack/react-start/server'
import { env } from 'cloudflare:workers'
import { HTTP_STATUS } from '@auctionhouse/api-client'
import type { Authed } from '@auctionhouse/api-client'

const COOKIE_HEADER = 'cookie'
const VISITOR_COUNTRY_HEADER = 'cf-ipcountry'
const FORWARDED_HEADERS = [COOKIE_HEADER, VISITOR_COUNTRY_HEADER] as const
const JSON_CONTENT_TYPE = { 'content-type': 'application/json' } as const
const POST_METHOD = 'POST'

export class ApiRequestError extends Error {
  constructor(path: string, status: number) {
    super(`API request to ${path} failed with status ${status}`)
  }
}

function forwardedHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name)
    if (value !== null) {
      headers[name] = value
    }
  }
  return headers
}

function fetchApi(path: string): Promise<Response> {
  const request = getRequest()
  return env.API.fetch(new URL(path, request.url), {
    headers: forwardedHeaders(request),
  })
}

async function readOk<Value>(
  path: string,
  response: Response,
  read: (body: unknown) => Value,
): Promise<Value> {
  if (!response.ok) {
    throw new ApiRequestError(path, response.status)
  }
  return read(await response.json())
}

export async function getPublic<Value>(
  path: string,
  read: (body: unknown) => Value,
): Promise<Value> {
  return readOk(path, await fetchApi(path), read)
}

export async function findPublic<Value>(
  path: string,
  read: (body: unknown) => Value,
): Promise<Value | null> {
  const response = await fetchApi(path)
  if (
    response.status === HTTP_STATUS.notFound ||
    response.status === HTTP_STATUS.badRequest
  ) {
    return null
  }
  return readOk(path, response, read)
}

export interface ApiPostOutcome {
  status: number
  body: unknown
}

export async function postAsVisitor(
  path: string,
  payload: unknown,
): Promise<ApiPostOutcome> {
  const request = getRequest()
  const cookie = request.headers.get(COOKIE_HEADER)
  const response = await env.API.fetch(new URL(path, request.url), {
    method: POST_METHOD,
    headers: {
      ...JSON_CONTENT_TYPE,
      ...(cookie === null ? {} : { [COOKIE_HEADER]: cookie }),
    },
    body: JSON.stringify(payload),
  })
  return {
    status: response.status,
    body: await response.json().catch(() => null),
  }
}

export function absoluteUrl(path: string): string {
  return new URL(path, getRequest().url).toString()
}

const SIGNED_OUT = { signedIn: false } as const

export async function getAuthed<Value>(
  path: string,
  read: (body: unknown) => Value,
): Promise<Authed<Value>> {
  const response = await fetchApi(path)
  if (response.status === HTTP_STATUS.unauthorized) {
    return SIGNED_OUT
  }
  return { signedIn: true, value: await readOk(path, response, read) }
}

export async function findAuthed<Value>(
  path: string,
  read: (body: unknown) => Value,
): Promise<Authed<Value | null>> {
  const response = await fetchApi(path)
  if (response.status === HTTP_STATUS.unauthorized) {
    return SIGNED_OUT
  }
  if (
    response.status === HTTP_STATUS.notFound ||
    response.status === HTTP_STATUS.badRequest
  ) {
    return { signedIn: true, value: null }
  }
  return { signedIn: true, value: await readOk(path, response, read) }
}
