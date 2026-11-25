import { readMessageType } from '@auctionhouse/api-client'
import { CLOSE_CODE, failuresAfterClose, reconnectDelay } from './backoff'

const LIVE_MESSAGE = { changed: 'changed' } as const

export interface LiveSocket {
  onopen: (() => void) | null
  onmessage: ((event: { data: unknown }) => void) | null
  onclose: ((event: { code?: number }) => void) | null
  close: (code?: number) => void
}

export interface LiveChannelOptions {
  open: () => Promise<LiveSocket | null>
  onChanged: () => void
  now?: () => number
  random?: () => number
  schedule?: (run: () => void, delayMs: number) => unknown
  cancel?: (handle: unknown) => void
}

export interface LiveChannel {
  start: () => void
  stop: () => void
}

export function isChangedMessage(data: unknown): boolean {
  if (typeof data !== 'string') {
    return false
  }
  try {
    const body: unknown = JSON.parse(data)
    return readMessageType(body) === LIVE_MESSAGE.changed
  } catch {
    return false
  }
}

export function createLiveChannel(options: LiveChannelOptions): LiveChannel {
  const now = options.now ?? Date.now
  const random = options.random ?? Math.random
  const schedule =
    options.schedule ?? ((run, delayMs) => setTimeout(run, delayMs))
  const cancel =
    options.cancel ??
    ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>))

  let socket: LiveSocket | null = null
  let retry: unknown = null
  let failures = 0
  let hasDropped = false
  let generation = 0
  let isRunning = false

  function retryLater(run: number, closeCode: number, openedAt: number | null) {
    if (run !== generation) {
      return
    }
    socket = null
    hasDropped = true
    failures = failuresAfterClose(failures, openedAt, now())
    retry = schedule(
      () => void connect(run),
      reconnectDelay(failures, closeCode, random()),
    )
  }

  async function connect(run: number) {
    retry = null
    let opened: LiveSocket | null
    try {
      opened = await options.open()
    } catch {
      opened = null
    }
    if (run !== generation) {
      opened?.close(CLOSE_CODE.normal)
      return
    }
    if (opened === null) {
      retryLater(run, CLOSE_CODE.normal, null)
      return
    }
    let openedAt: number | null = null
    socket = opened
    opened.onopen = () => {
      openedAt = now()
      if (run === generation && hasDropped) {
        hasDropped = false
        options.onChanged()
      }
    }
    opened.onmessage = (event) => {
      if (run === generation && isChangedMessage(event.data)) {
        options.onChanged()
      }
    }
    opened.onclose = (event) =>
      retryLater(run, event.code ?? CLOSE_CODE.normal, openedAt)
  }

  return {
    start() {
      if (isRunning) {
        return
      }
      isRunning = true
      generation += 1
      failures = 0
      hasDropped = false
      void connect(generation)
    },
    stop() {
      if (!isRunning) {
        return
      }
      isRunning = false
      generation += 1
      if (retry !== null) {
        cancel(retry)
        retry = null
      }
      const open = socket
      socket = null
      if (open !== null) {
        open.onopen = null
        open.onmessage = null
        open.onclose = null
        open.close(CLOSE_CODE.normal)
      }
    },
  }
}
