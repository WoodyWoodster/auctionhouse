import { HTTP_STATUS } from '@auctionhouse/api-client'
import { QueryClient } from '@tanstack/react-query'
import { failureOf } from '@/lib/api/http'

const STALE_TIME_MS = 30_000
const MAX_RETRIES = 2
const SERVER_ERROR_FLOOR = 500

function shouldRetry(failureCount: number, error: unknown): boolean {
  const { status } = failureOf(error)
  const isRetryable = status === null || status >= SERVER_ERROR_FLOOR
  return isRetryable && failureCount < MAX_RETRIES
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_TIME_MS, retry: shouldRetry },
      mutations: { retry: false },
    },
  })
}

export function isNotFound(error: unknown): boolean {
  return failureOf(error).status === HTTP_STATUS.notFound
}
