export const CLOSE_CODE = { normal: 1000, tryAgainLater: 1013 } as const

export const RECONNECT = {
  initialDelayMs: 1000,
  maxDelayMs: 60_000,
  factor: 2,
  jitter: 0.25,
  stableAfterMs: 10_000,
} as const

export function reconnectDelay(
  failures: number,
  closeCode: number,
  random: number,
): number {
  const attempts = Math.max(failures, 1)
  const base =
    closeCode === CLOSE_CODE.tryAgainLater
      ? RECONNECT.maxDelayMs
      : Math.min(
          RECONNECT.maxDelayMs,
          RECONNECT.initialDelayMs * RECONNECT.factor ** (attempts - 1),
        )
  return Math.round(base * (1 + random * RECONNECT.jitter))
}

export function failuresAfterClose(
  failures: number,
  openedAt: number | null,
  closedAt: number,
): number {
  const wasStable =
    openedAt !== null && closedAt - openedAt >= RECONNECT.stableAfterMs
  return wasStable ? 1 : failures + 1
}
