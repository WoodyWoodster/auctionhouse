import {
  createFileRoute,
  notFound,
  rootRouteId,
  useRouter,
} from '@tanstack/react-router'
import { useEffect } from 'react'
import { ComposeMessage } from '#/components/messages/ComposeMessage'
import { ConversationList } from '#/components/messages/ConversationList'
import { MessageList } from '#/components/messages/MessageList'
import {
  MESSAGES_PANE,
  MessagesLayout,
} from '#/components/messages/MessagesLayout'
import { ThreadHeader } from '#/components/messages/ThreadHeader'
import { getThreadListing } from '#/components/messages/thread.functions'
import { ErrorPage } from '#/components/site/PageMessage'
import { StaleNotice } from '#/components/site/StaleNotice'
import { requireSignedIn } from '#/lib/auth/redirect'
import {
  CONVERSATION_ROLE,
  OTHER_SIDE,
} from '@auctionhouse/api-client'
import {
  getConversationPage,
  getConversations,
} from '#/lib/marketplace/messages.functions'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { pageTitle } from '#/lib/site'
import { useShell } from '#/lib/use-shell'

export const Route = createFileRoute('/messages/$id')({
  head: () => ({ meta: [{ title: pageTitle('Conversation') }] }),
  loader: ({ cause, params, location }) =>
    keepOnFailedRefresh(cause, async () => {
      const [found, inbox, listing] = await Promise.all([
        getConversationPage({ data: params.id }),
        getConversations(),
        getThreadListing({ data: params.id }),
      ])
      const page = requireSignedIn(found, location.href)
      if (page === null) {
        throw notFound()
      }
      return {
        page,
        listing,
        conversations: requireSignedIn(inbox, location.href),
      }
    }),
  component: ConversationPage,
})

function ConversationPage() {
  const { id } = Route.useParams()
  const loaded = Route.useLoaderData()
  const thread = useLastLoaded(loaded, id)
  const unreadCount = useShell().account?.unreadConversations ?? 0
  const router = useRouter()
  const latestMessageId = thread.value?.page.messages.at(-1)?.id ?? null

  useEffect(() => {
    if (unreadCount > 0 && latestMessageId !== null) {
      void router.invalidate({
        filter: (match) => match.routeId === rootRouteId,
      })
    }
  }, [router, id, latestMessageId, unreadCount])

  if (thread.value === null) {
    return <ErrorPage />
  }

  const { page, listing, conversations } = thread.value
  const otherSide = OTHER_SIDE[page.side]
  const otherPartyName = page.otherPartyName ?? CONVERSATION_ROLE[otherSide]

  return (
    <MessagesLayout
      mobilePane={MESSAGES_PANE.thread}
      list={<ConversationList conversations={conversations} currentId={id} />}
    >
      <ThreadHeader
        otherPartyName={otherPartyName}
        otherSide={otherSide}
        listingId={page.listingId}
        listingTitle={page.listingTitle}
        listing={listing}
      />
      <StaleNotice isStale={thread.isStale} />
      <MessageList
        key={`${id}-messages`}
        messages={page.messages}
        side={page.side}
        otherPartyName={otherPartyName}
      />
      <ComposeMessage
        key={`${id}-compose`}
        conversationId={id}
        otherPartyName={otherPartyName}
      />
    </MessagesLayout>
  )
}
