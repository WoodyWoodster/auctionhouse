import type { ApiFailure } from '@auctionhouse/api-client'
import { useMutation } from '@tanstack/react-query'
import { type ApiResult, failureOf, unwrap } from '@/lib/api/http'

interface ApiMutationOptions<Input, Value> {
  request: (input: Input) => Promise<ApiResult<Value>>
  describeFailure: (failure: ApiFailure) => string
  onSuccess?: (value: Value, input: Input) => unknown
  onFailure?: (failure: ApiFailure, input: Input) => unknown
}

export function useApiMutation<Input, Value>({
  request,
  describeFailure,
  onSuccess,
  onFailure,
}: ApiMutationOptions<Input, Value>) {
  const mutation = useMutation({
    mutationFn: async (input: Input) => unwrap(await request(input)),
    onSuccess: (value, input) => onSuccess?.(value, input),
    onError: (error, input) => onFailure?.(failureOf(error), input),
  })
  return {
    run: mutation.mutate,
    isRunning: mutation.isPending,
    isDone: mutation.isSuccess,
    failure: mutation.isError ? failureOf(mutation.error) : null,
    error: mutation.isError ? describeFailure(failureOf(mutation.error)) : null,
    reset: mutation.reset,
  }
}
