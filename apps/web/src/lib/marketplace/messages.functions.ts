import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from '@auctionhouse/api-client'
import { findAuthed, findPublic, getAuthed } from './api.server'
import {
  readConversationBody,
  readConversationsBody,
  readListingBody,
  readShopBody,
} from '@auctionhouse/api-client'
import type {
  Authed,
  Conversation,
  ConversationPage,
  ConversationSummary,
} from '@auctionhouse/api-client'

async function describeConversation(
  conversation: Conversation,
): Promise<ConversationPage> {
  try {
    const summaries = await getAuthed(
      API_PATH.conversations,
      readConversationsBody,
    )
    const summary = summaries.signedIn
      ? summaries.value.find((item) => item.id === conversation.id)
      : undefined
    if (summary !== undefined) {
      return {
        ...conversation,
        listingTitle: summary.listingTitle,
        otherPartyName: summary.otherPartyName,
      }
    }
    const [listing, shop] = await Promise.all([
      findPublic(API_PATH.listing(conversation.listingId), readListingBody),
      findPublic(API_PATH.shop(conversation.sellerId), readShopBody),
    ])
    return {
      ...conversation,
      listingTitle: listing?.title ?? null,
      otherPartyName: shop?.displayName ?? null,
    }
  } catch {
    return { ...conversation, listingTitle: null, otherPartyName: null }
  }
}

export const getConversations = createServerFn({ method: 'GET' }).handler(
  (): Promise<Authed<ConversationSummary[]>> =>
    getAuthed(API_PATH.conversations, readConversationsBody),
)

export const getConversationPage = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(async ({ data }): Promise<Authed<ConversationPage | null>> => {
    const found = await findAuthed(
      API_PATH.conversation(data),
      readConversationBody,
    )
    if (!found.signedIn) {
      return found
    }
    if (found.value === null) {
      return { signedIn: true, value: null }
    }
    return { signedIn: true, value: await describeConversation(found.value) }
  })
