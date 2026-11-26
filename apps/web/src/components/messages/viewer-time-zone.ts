import { useSyncExternalStore } from 'react'

function subscribe() {
  return () => {}
}

function readTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

function readServerTimeZone(): null {
  return null
}

export type ViewerTimeZone = string | null

export function useViewerTimeZone(): ViewerTimeZone {
  return useSyncExternalStore(subscribe, readTimeZone, readServerTimeZone)
}
