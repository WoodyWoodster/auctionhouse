import { isNotFound, isRedirect } from '@tanstack/react-router'
import { useState } from 'react'

const LOAD_CAUSE = { stay: 'stay' } as const

export type Refreshable<Value> =
  | { isFresh: true; value: Value }
  | { isFresh: false }

interface Kept<Value> {
  key: string
  value: Value
}

export interface LastLoaded<Value> {
  value: Value | null
  isStale: boolean
}

export async function keepOnFailedRefresh<Value>(
  cause: string,
  load: () => Promise<Value>,
): Promise<Refreshable<Value>> {
  try {
    return { isFresh: true, value: await load() }
  } catch (error) {
    if (cause !== LOAD_CAUSE.stay || isRedirect(error) || isNotFound(error)) {
      throw error
    }
    return { isFresh: false }
  }
}

export function useLastLoaded<Value>(
  loaded: Refreshable<Value>,
  key: string,
): LastLoaded<Value> {
  const [kept, setKept] = useState<Kept<Value> | null>(null)
  if (
    loaded.isFresh &&
    (kept === null || kept.key !== key || kept.value !== loaded.value)
  ) {
    setKept({ key, value: loaded.value })
  }
  if (loaded.isFresh) {
    return { value: loaded.value, isStale: false }
  }
  return {
    value: kept !== null && kept.key === key ? kept.value : null,
    isStale: true,
  }
}
