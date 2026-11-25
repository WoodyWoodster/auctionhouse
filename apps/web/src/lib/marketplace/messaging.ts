import { ignoreBody, postApi } from './api-client'
import {
  API_ERROR,
  type ApiFailure,
  type ApiMessages,
  describeApiFailure,
} from '@auctionhouse/api-client'
import { API_PATH } from '@auctionhouse/api-client'
import { readConversationIdBody } from '@auctionhouse/api-client'

const TOO_FAST_MESSAGE =
  'You are sending messages too quickly. Wait a minute, then try again.'

const START_MESSAGES: ApiMessages = {
  [API_ERROR.ownListingConversation]:
    'This is your own listing, so there is no seller to message.',
  [API_ERROR.listingNotFound]:
    'This listing is no longer available, so its seller cannot be messaged from here.',
}

const SEND_MESSAGES: ApiMessages = {
  [API_ERROR.tooManyAttempts]: TOO_FAST_MESSAGE,
  [API_ERROR.conversationNotFound]:
    'This conversation could not be found. Go back to your messages and open it again.',
}

const START_FALLBACK =
  'The conversation could not be opened right now. Try again in a moment.'

const SEND_FALLBACK =
  'Your message was not sent. It is still in the box below, so you can try again in a moment.'

export function startConversation(listingId: string) {
  return postApi(API_PATH.conversations, { listingId }, readConversationIdBody)
}

export function sendMessage(conversationId: string, body: string) {
  return postApi(
    API_PATH.conversationMessages(conversationId),
    { body },
    ignoreBody,
  )
}

export function describeStartConversationFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, START_MESSAGES, START_FALLBACK)
}

export function describeSendMessageFailure(failure: ApiFailure): string {
  return describeApiFailure(failure, SEND_MESSAGES, SEND_FALLBACK)
}
