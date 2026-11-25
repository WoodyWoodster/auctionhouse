import type { ApiFailure } from './api-errors'
import { readErrorCode } from './read'

const JSON_HEADERS = { 'content-type': 'application/json' } as const
const POST = 'POST'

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

async function send(path: string, payload: unknown): Promise<Response | null> {
  try {
    return await fetch(
      path,
      payload === undefined
        ? { method: POST }
        : { method: POST, headers: JSON_HEADERS, body: JSON.stringify(payload) },
    )
  } catch {
    return null
  }
}

export async function postApi<Value>(
  path: string,
  payload: unknown,
  read: (body: unknown) => Value,
): Promise<ApiResult<Value>> {
  const response = await send(path, payload)
  if (response === null) {
    return failed({ status: null, code: null })
  }
  const body = await readBody(response)
  if (!response.ok) {
    return failed({ status: response.status, code: readErrorCode(body) })
  }
  try {
    return { ok: true, value: read(body) }
  } catch {
    return failed({ status: response.status, code: null })
  }
}

export function ignoreBody(): null {
  return null
}
