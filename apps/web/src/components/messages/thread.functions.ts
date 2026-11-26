import { createServerFn } from '@tanstack/react-start'
import type { ThreadListing } from './thread-listing'
import { loadThreadListing } from './thread-listing.server'

export const getThreadListing = createServerFn({ method: 'GET' })
  .validator((conversationId: string) => conversationId)
  .handler(
    ({ data }): Promise<ThreadListing | null> => loadThreadListing(data),
  )
