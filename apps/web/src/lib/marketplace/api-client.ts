import type { ApiFailure } from '@auctionhouse/api-client'
import { readErrorCode, readErrorDetails } from '@auctionhouse/api-client'

const CONTENT_TYPE_HEADER = 'content-type'
const JSON_HEADERS = { [CONTENT_TYPE_HEADER]: 'application/json' } as const
const METHOD = { post: 'POST', patch: 'PATCH', delete: 'DELETE' } as const

export type ApiResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; failure: ApiFailure }

function failed<Value>(failure: ApiFailure): ApiResult<Value> {
  return { ok: false, failure }
}

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

async function send(path: string, init: RequestInit): Promise<Response | null> {
  try {
    return await fetch(path, init)
  } catch {
    return null
  }
}

async function callApi<Value>(
  path: string,
  init: RequestInit,
  read: (body: unknown) => Value,
): Promise<ApiResult<Value>> {
  const response = await send(path, init)
  if (response === null) {
    return failed({ status: null, code: null, details: null })
  }
  const body = await readBody(response)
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

export function postApi<Value>(
  path: string,
  payload: unknown,
  read: (body: unknown) => Value,
): Promise<ApiResult<Value>> {
  return callApi(
    path,
    payload === undefined
      ? { method: METHOD.post }
      : {
          method: METHOD.post,
          headers: JSON_HEADERS,
          body: JSON.stringify(payload),
        },
    read,
  )
}

export function patchApi<Value>(
  path: string,
  payload: unknown,
  read: (body: unknown) => Value,
): Promise<ApiResult<Value>> {
  return callApi(
    path,
    {
      method: METHOD.patch,
      headers: JSON_HEADERS,
      body: JSON.stringify(payload),
    },
    read,
  )
}

export function uploadApi<Value>(
  path: string,
  file: Blob,
  contentType: string,
  read: (body: unknown) => Value,
): Promise<ApiResult<Value>> {
  return callApi(
    path,
    {
      method: METHOD.post,
      headers: { [CONTENT_TYPE_HEADER]: contentType },
      body: file,
    },
    read,
  )
}

export function deleteApi<Value>(
  path: string,
  read: (body: unknown) => Value,
): Promise<ApiResult<Value>> {
  return callApi(path, { method: METHOD.delete }, read)
}

export function ignoreBody(): null {
  return null
}
