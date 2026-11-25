import {
  API_ERROR,
  API_PATH,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
  readConversationBody,
  readConversationIdBody,
  readConversationsBody,
} from '@auctionhouse/api-client'
import { MAX_MESSAGE_LENGTH } from '@auctionhouse/domain'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useAuth } from '@/features/auth/use-auth'
import { api } from '@/lib/api/client'
import { ignoreBody, unwrap } from '@/lib/api/http'
import { QUERY_KEY } from '@/lib/query/keys'
import { useApiMutation } from '@/lib/query/use-api-mutation'

const START_MESSAGES: ApiMessages = {
  [API_ERROR.ownListingConversation]:
    'This is your own listing, so there is no seller to message.',
  [API_ERROR.listingNotFound]:
    'This listing is no longer available, so its seller cannot be messaged from here.',
}

const SEND_MESSAGES: ApiMessages = {
  [API_ERROR.tooManyAttempts]:
    'You are sending messages too quickly. Wait a minute, then try again.',
  [API_ERROR.conversationNotFound]:
    'This conversation could not be found. Go back to your messages and open it again.',
}

const START_FALLBACK =
  'The conversation could not be opened right now. Try again in a moment.'

const SEND_FALLBACK =
  'Your message was not sent. It is still in the box below, so you can try again in a moment.'

export function describeStartConversationFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, START_MESSAGES, START_FALLBACK)
}

export function describeSendMessageFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, SEND_MESSAGES, SEND_FALLBACK)
}

export function validateMessage(body: string): string | null {
  const { length } = body.trim()
  if (length === 0) {
    return 'Write a message before sending.'
  }
  return length > MAX_MESSAGE_LENGTH
    ? `Use ${MAX_MESSAGE_LENGTH} characters or fewer.`
    : null
}

export function useConversations() {
  const { isSignedIn } = useAuth()
  return useQuery({
    queryKey: QUERY_KEY.conversations,
    queryFn: async () =>
      unwrap(await api.get(API_PATH.conversations, readConversationsBody)),
    enabled: isSignedIn,
  })
}

export function useConversation(id: string) {
  const { isSignedIn } = useAuth()
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: QUERY_KEY.conversation(id),
    queryFn: async () =>
      unwrap(await api.get(API_PATH.conversation(id), readConversationBody)),
    enabled: isSignedIn,
  })
  const readAt = query.dataUpdatedAt

  useEffect(() => {
    if (readAt === 0) {
      return
    }
    void queryClient.invalidateQueries({ queryKey: QUERY_KEY.account })
    void queryClient.invalidateQueries({
      queryKey: QUERY_KEY.conversations,
      exact: true,
    })
  }, [readAt, queryClient])

  return query
}

export function useStartConversation(onOpened: (conversationId: string) => void) {
  const queryClient = useQueryClient()
  return useApiMutation({
    request: (listingId: string) =>
      api.post(API_PATH.conversations, { listingId }, readConversationIdBody),
    describeFailure: describeStartConversationFailure,
    onSuccess: (conversationId) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY.conversations })
      onOpened(conversationId)
    },
  })
}

export function useSendMessage(conversationId: string, onSent: () => void) {
  const queryClient = useQueryClient()
  return useApiMutation({
    request: (body: string) =>
      api.post(API_PATH.conversationMessages(conversationId), { body }, ignoreBody),
    describeFailure: describeSendMessageFailure,
    onSuccess: async () => {
      onSent()
      await queryClient.invalidateQueries({
        queryKey: QUERY_KEY.conversations,
      })
    },
  })
}
