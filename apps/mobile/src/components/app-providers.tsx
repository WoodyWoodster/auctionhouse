import { QueryClientProvider, useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/use-auth'
import { useLiveUpdates } from '@/lib/live/use-live-updates'
import { QUERY_KEY } from '@/lib/query/keys'
import { createQueryClient } from '@/lib/query/query-client'
import { useRefreshOnForeground } from '@/lib/query/use-refresh-on-foreground'

function SessionBoundary({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const userId = useAuth().user?.id ?? null

  useEffect(
    () => () => {
      queryClient.removeQueries({ queryKey: QUERY_KEY.private })
    },
    [userId, queryClient],
  )
  useLiveUpdates(userId)
  useRefreshOnForeground()

  return children
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <SessionBoundary>{children}</SessionBoundary>
    </QueryClientProvider>
  )
}
