import { useState } from 'react'
import type { ApiResult } from './api-client'
import type { ApiFailure } from '@auctionhouse/api-client'

interface ApiActionOptions<Value> {
  request: () => Promise<ApiResult<Value>>
  describeFailure: (failure: ApiFailure) => string | null
  onSuccess: (value: Value) => Promise<void> | void
  onFailure?: (failure: ApiFailure) => Promise<void> | void
  leavesPage?: boolean
}

export function useApiAction<Value>({
  request,
  describeFailure,
  onSuccess,
  onFailure,
  leavesPage = false,
}: ApiActionOptions<Value>) {
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run() {
    setIsRunning(true)
    setError(null)
    const result = await request()
    if (!result.ok) {
      await onFailure?.(result.failure)
      setError(describeFailure(result.failure))
      setIsRunning(false)
      return
    }
    await onSuccess(result.value)
    if (!leavesPage) {
      setIsRunning(false)
    }
  }

  return { isRunning, error, run }
}
