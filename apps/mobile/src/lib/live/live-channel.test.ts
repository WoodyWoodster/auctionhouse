import { describe, expect, it } from 'vitest'
import { CLOSE_CODE } from './backoff'
import { createLiveChannel, type LiveSocket } from './live-channel'
import { liveSocketUrl } from './live-url'

interface FakeSocket extends LiveSocket {
  closedWith: number | null
}

function harness() {
  const sockets: FakeSocket[] = []
  const scheduled: { run: () => void; delayMs: number; cancelled: boolean }[] = []
  let changes = 0
  let time = 0
  const channel = createLiveChannel({
    open: async () => {
      const socket: FakeSocket = {
        onopen: null,
        onmessage: null,
        onclose: null,
        closedWith: null,
        close(code) {
          socket.closedWith = code ?? null
        },
      }
      sockets.push(socket)
      return socket
    },
    onChanged: () => {
      changes += 1
    },
    now: () => time,
    random: () => 0,
    schedule: (run, delayMs) => {
      const entry = { run, delayMs, cancelled: false }
      scheduled.push(entry)
      return entry
    },
    cancel: (handle) => {
      ;(handle as { cancelled: boolean }).cancelled = true
    },
  })
  return {
    channel,
    sockets,
    scheduled,
    changes: () => changes,
    advance: (ms: number) => {
      time += ms
    },
    settle: () => new Promise((resolve) => setTimeout(resolve, 0)),
  }
}

const CHANGED = JSON.stringify({ type: 'changed' })

describe('createLiveChannel', () => {
  it('reports a changed message and ignores anything else', async () => {
    const live = harness()
    live.channel.start()
    await live.settle()
    const socket = live.sockets[0]

    socket?.onopen?.()
    socket?.onmessage?.({ data: CHANGED })
    socket?.onmessage?.({ data: JSON.stringify({ type: 'other' }) })
    socket?.onmessage?.({ data: 'not json' })
    socket?.onmessage?.({ data: 42 })

    expect(live.changes()).toBe(1)
  })

  it('reconnects with growing delays and refreshes once back online', async () => {
    const live = harness()
    live.channel.start()
    await live.settle()

    live.sockets[0]?.onclose?.({ code: 1006 })
    live.scheduled[0]?.run()
    await live.settle()
    live.sockets[1]?.onclose?.({ code: 1006 })

    expect(live.scheduled.map((entry) => entry.delayMs)).toEqual([1000, 2000])

    live.scheduled[1]?.run()
    await live.settle()
    live.sockets[2]?.onopen?.()

    expect(live.changes()).toBe(1)
  })

  it('starts the backoff over after a stable connection', async () => {
    const live = harness()
    live.channel.start()
    await live.settle()
    live.sockets[0]?.onclose?.({ code: 1006 })
    live.scheduled[0]?.run()
    await live.settle()
    live.sockets[1]?.onopen?.()
    live.advance(60_000)
    live.sockets[1]?.onclose?.({ code: 1006 })

    expect(live.scheduled.at(-1)?.delayMs).toBe(1000)
  })

  it('backs off fully when the server says try again later', async () => {
    const live = harness()
    live.channel.start()
    await live.settle()
    live.sockets[0]?.onclose?.({ code: CLOSE_CODE.tryAgainLater })

    expect(live.scheduled[0]?.delayMs).toBe(60_000)
  })

  it('closes the socket, cancels the retry and stays quiet after stop', async () => {
    const live = harness()
    live.channel.start()
    await live.settle()
    const first = live.sockets[0]
    const onMessage = first?.onmessage
    live.channel.stop()
    onMessage?.({ data: CHANGED })

    expect(first?.closedWith).toBe(CLOSE_CODE.normal)
    expect(live.changes()).toBe(0)
    expect(live.scheduled).toHaveLength(0)

    live.channel.start()
    await live.settle()
    live.sockets[1]?.onclose?.({ code: 1006 })
    live.channel.stop()

    expect(live.scheduled[0]?.cancelled).toBe(true)
  })

  it('closes a socket that finishes opening after stop', async () => {
    const live = harness()
    live.channel.start()
    live.channel.stop()
    await live.settle()

    expect(live.sockets[0]?.closedWith).toBe(CLOSE_CODE.normal)
  })
})

describe('liveSocketUrl', () => {
  it('uses a secure socket for an https base', () => {
    expect(liveSocketUrl('https://example.test')).toBe(
      'wss://example.test/api/cart/live',
    )
  })

  it('uses a plain socket for local development', () => {
    expect(liveSocketUrl('http://localhost:3000')).toBe(
      'ws://localhost:3000/api/cart/live',
    )
  })
})
