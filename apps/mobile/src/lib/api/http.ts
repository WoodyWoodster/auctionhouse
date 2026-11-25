import {
  type ApiFailure,
  readErrorCode,
  readErrorDetails,
} from '@auctionhouse/api-client'
import { type SessionTransport, sessionRequest } from './cookie-header'

const CONTENT_TYPE_HEADER = 'content-type'
const JSON_CONTENT_TYPE = 'application/json'
const METHOD = { get: 'GET', post: 'POST', delete: 'DELETE' } as const
type Method = (typeof METHOD)[keyof typeof METHOD]

export type ApiResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; failure: ApiFailure }

export type ReadBody<Value> = (body: unknown) => Value

export interface ApiTransport {
  baseUrl: string
  sessionTransport: SessionTransport
  getCookie: () => Promise<string> | string
  fetch: (url: string, init: RequestInit) => Promise<Response>
}

export interface ApiClient {
  get: <Value>(path: string, read: ReadBody<Value>) => Promise<ApiResult<Value>>
  post: <Value>(
    path: string,
    payload: unknown,
    read: ReadBody<Value>,
  ) => Promise<ApiResult<Value>>
  delete: <Value>(path: string, read: ReadBody<Value>) => Promise<ApiResult<Value>>
}

export class ApiFailureError extends Error {
  readonly failure: ApiFailure

  constructor(failure: ApiFailure) {
    super(`API request failed (${failure.code ?? failure.status ?? 'network'})`)
    this.failure = failure
  }
}

export function unwrap<Value>(result: ApiResult<Value>): Value {
  if (!result.ok) {
    throw new ApiFailureError(result.failure)
  }
  return result.value
}

export function failureOf(error: unknown): ApiFailure {
  return error instanceof ApiFailureError
    ? error.failure
    : { status: null, code: null, details: null }
}

export function ignoreBody(): null {
  return null
}

function failed<Value>(failure: ApiFailure): ApiResult<Value> {
  return { ok: false, failure }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

async function readCookie(transport: ApiTransport): Promise<string> {
  try {
    return await transport.getCookie()
  } catch {
    return ''
  }
}

export function createApiClient(transport: ApiTransport): ApiClient {
  async function call<Value>(
    method: Method,
    path: string,
    payload: unknown,
    read: ReadBody<Value>,
  ): Promise<ApiResult<Value>> {
    const session = sessionRequest(
      transport.sessionTransport,
      await readCookie(transport),
    )
    const hasBody = payload !== undefined
    let response: Response
    try {
      response = await transport.fetch(`${transport.baseUrl}${path}`, {
        method,
        credentials: session.credentials,
        headers: {
          ...session.headers,
          ...(hasBody ? { [CONTENT_TYPE_HEADER]: JSON_CONTENT_TYPE } : {}),
        },
        ...(hasBody ? { body: JSON.stringify(payload) } : {}),
      })
    } catch {
      return failed({ status: null, code: null, details: null })
    }
    const body = await readJson(response)
    if (!response.ok) {
      return failed({
        status: response.status,
        code: readErrorCode(body),
        details: readErrorDetails(body),
      })
    }
    try {
      return { ok: true, value: read(body) }
    } catch {
      return failed({ status: response.status, code: null, details: null })
    }
  }

  return {
    get: (path, read) => call(METHOD.get, path, undefined, read),
    post: (path, payload, read) => call(METHOD.post, path, payload, read),
    delete: (path, read) => call(METHOD.delete, path, undefined, read),
  }
}
