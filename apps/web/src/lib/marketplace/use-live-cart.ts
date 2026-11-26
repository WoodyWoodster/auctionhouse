import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'
import {
  API_ERROR,
  API_PATH,
  readErrorCode,
  readMessageType,
} from '@auctionhouse/api-client'

const LIVE_CART_MESSAGE = { changed: 'changed' } as const
const PAGE_PROTOCOL = { secure: 'https:' } as const
const SOCKET_PROTOCOL = { secure: 'wss:', plain: 'ws:' } as const
const CLOSE_CODE = { normal: 1000, tryAgainLater: 1013 } as const
const VISIBILITY_EVENT = 'visibilitychange'
const HIDDEN = 'hidden'
const GUEST_WATCHER = 'guest'
const RECONNECT = {
  initialDelayMs: 1000,
  maxDelayMs: 60_000,
  factor: 2,
  jitter: 0.25,
  stableAfterMs: 10_000,
} as const

function liveCartUrl(): string {
  const url = new URL(API_PATH.cartLive, window.location.href)
  url.protocol =
    window.location.protocol === PAGE_PROTOCOL.secure
      ? SOCKET_PROTOCOL.secure
      : SOCKET_PROTOCOL.plain
  return url.toString()
}

function isChangedMessage(data: unknown): boolean {
  if (typeof data !== 'string') {
    return false
  }
  try {
    const body: unknown = JSON.parse(data)
    return readMessageType(body) === LIVE_CART_MESSAGE.changed
  } catch {
    return false
  }
}

function reconnectDelay(failures: number, closeCode: number): number {
  const base =
    closeCode === CLOSE_CODE.tryAgainLater
      ? RECONNECT.maxDelayMs
      : Math.min(
          RECONNECT.maxDelayMs,
          RECONNECT.initialDelayMs * RECONNECT.factor ** (failures - 1),
        )
  return base * (1 + Math.random() * RECONNECT.jitter)
}

async function hasNoCartToWatch(): Promise<boolean> {
  try {
    const response = await fetch(API_PATH.cartLive)
    const body: unknown = await response.json()
    return readErrorCode(body) === API_ERROR.cartNotStarted
  } catch {
    return false
  }
}

function closeQuietly(socket: WebSocket) {
  if (socket.readyState === WebSocket.CONNECTING) {
    socket.addEventListener('open', () => socket.close(CLOSE_CODE.normal))
    return
  }
  socket.close(CLOSE_CODE.normal)
}

export function liveCartWatcher(
  userId: string | null,
  itemCount: number,
): string | null {
  if (userId !== null) {
    return userId
  }
  return itemCount > 0 ? GUEST_WATCHER : null
}

export function useLiveCart(watcher: string | null) {
  const router = useRouter()

  useEffect(() => {
    if (watcher === null) {
      return
    }
    let socket: WebSocket | null = null
    let retryTimer: ReturnType<typeof setTimeout> | null = null
    let failures = 0
    let hasDropped = false
    let isStopped = false
    let isRefreshing = false
    let isRefreshQueued = false

    async function refresh() {
      if (isRefreshing) {
        isRefreshQueued = true
        return
      }
      isRefreshing = true
      try {
        await router.invalidate()
      } finally {
        isRefreshing = false
        if (isRefreshQueued && !isStopped) {
          isRefreshQueued = false
          void refresh()
        }
      }
    }

    async function retryAfter(delayMs: number, hasEverOpened: boolean) {
      if (!hasEverOpened && (await hasNoCartToWatch())) {
        if (!isStopped) {
          void refresh()
        }
        return
      }
      if (!isStopped) {
        retryTimer = setTimeout(connect, delayMs)
      }
    }

    function connect() {
      retryTimer = null
      if (document.visibilityState === HIDDEN) {
        document.addEventListener(VISIBILITY_EVENT, connectWhenVisible)
        return
      }
      const opened = new WebSocket(liveCartUrl())
      let openedAt: number | null = null
      socket = opened
      opened.addEventListener('open', () => {
        openedAt = Date.now()
        if (hasDropped && !isStopped) {
          hasDropped = false
          void refresh()
        }
      })
      opened.addEventListener('message', (event: MessageEvent<unknown>) => {
        if (!isStopped && isChangedMessage(event.data)) {
          void refresh()
        }
      })
      opened.addEventListener('close', (event) => {
        if (isStopped) {
          return
        }
        socket = null
        hasDropped = true
        const wasStable =
          openedAt !== null &&
          Date.now() - openedAt >= RECONNECT.stableAfterMs
        failures = wasStable ? 1 : failures + 1
        void retryAfter(
          reconnectDelay(failures, event.code),
          openedAt !== null,
        )
      })
    }

    function connectWhenVisible() {
      if (document.visibilityState !== HIDDEN) {
        document.removeEventListener(VISIBILITY_EVENT, connectWhenVisible)
        connect()
      }
    }

    connect()

    return () => {
      isStopped = true
      document.removeEventListener(VISIBILITY_EVENT, connectWhenVisible)
      if (retryTimer !== null) {
        clearTimeout(retryTimer)
      }
      if (socket !== null) {
        closeQuietly(socket)
      }
    }
  }, [watcher, router])
}
