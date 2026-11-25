import { describe, expect, it } from 'vitest'
import {
  CLOSE_CODE,
  failuresAfterClose,
  RECONNECT,
  reconnectDelay,
} from './backoff'

describe('reconnectDelay', () => {
  it('doubles from the initial delay', () => {
    const delays = [1, 2, 3, 4].map((failures) =>
      reconnectDelay(failures, CLOSE_CODE.normal, 0),
    )
    expect(delays).toEqual([1000, 2000, 4000, 8000])
  })

  it('never exceeds the cap, even with full jitter', () => {
    expect(reconnectDelay(40, CLOSE_CODE.normal, 0)).toBe(RECONNECT.maxDelayMs)
    expect(reconnectDelay(40, CLOSE_CODE.normal, 1)).toBe(
      RECONNECT.maxDelayMs * (1 + RECONNECT.jitter),
    )
  })

  it('adds jitter on top of the base delay', () => {
    expect(reconnectDelay(1, CLOSE_CODE.normal, 1)).toBe(1250)
  })

  it('waits the full cap when the server asks to try again later', () => {
    expect(reconnectDelay(1, CLOSE_CODE.tryAgainLater, 0)).toBe(
      RECONNECT.maxDelayMs,
    )
  })

  it('treats a zero failure count as the first attempt', () => {
    expect(reconnectDelay(0, CLOSE_CODE.normal, 0)).toBe(1000)
  })
})

describe('failuresAfterClose', () => {
  it('counts another failure when the connection never opened', () => {
    expect(failuresAfterClose(3, null, 50_000)).toBe(4)
  })

  it('counts another failure when the connection dropped quickly', () => {
    expect(failuresAfterClose(3, 1000, 1000 + RECONNECT.stableAfterMs - 1)).toBe(4)
  })

  it('starts over after a stable connection', () => {
    expect(failuresAfterClose(7, 1000, 1000 + RECONNECT.stableAfterMs)).toBe(1)
  })
})
