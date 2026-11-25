import {
  Link,
  createFileRoute,
  notFound,
  rootRouteId,
  useRouter,
} from '@tanstack/react-router'
import { useEffect } from 'react'
import { ComposeMessage } from '#/components/messages/ComposeMessage'
import { MessageList } from '#/components/messages/MessageList'
import { ErrorPage } from '#/components/site/PageMessage'
import { StaleNotice } from '#/components/site/StaleNotice'
import { requireSignedIn } from '#/lib/auth/redirect'
import {
  CONVERSATION_ROLE,
  OTHER_SIDE,
} from '#/lib/marketplace/conversations'
import { getConversationPage } from '#/lib/marketplace/messages.functions'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { ROUTES, pageTitle } from '#/lib/site'
import { useShell } from '#/lib/use-shell'

const LINK_CLASS =
  'rounded-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export const Route = createFileRoute('/messages/$id')({
  head: () => ({ meta: [{ title: pageTitle('Conversation') }] }),
  loader: ({ cause, params, location }) =>
    keepOnFailedRefresh(cause, async () => {
      const page = requireSignedIn(
        await getConversationPage({ data: params.id }),
        location.href,
      )
      if (page === null) {
        throw notFound()
      }
      return page
    }),
  component: ConversationPage,
})

function ConversationPage() {
  const { id } = Route.useParams()
  const loaded = Route.useLoaderData()
  const thread = useLastLoaded(loaded, id)
  const unreadCount = useShell().account?.unreadConversations ?? 0
  const router = useRouter()
  const latestMessageId = thread.value?.messages.at(-1)?.id ?? null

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

  const { side, listingId, listingTitle, messages } = thread.value
  const otherPartyName =
    thread.value.otherPartyName ?? CONVERSATION_ROLE[OTHER_SIDE[side]]

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 sm:py-16">
      <div>
        <Link to={ROUTES.messages} className={`${LINK_CLASS} text-sm`}>
          All messages
        </Link>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-balance">
          Conversation with {otherPartyName}
        </h1>
        <p className="mt-1 text-muted-foreground">
          You are {CONVERSATION_ROLE[side]}. About{' '}
          <Link
            to={ROUTES.listing}
            params={{ id: listingId }}
            className={LINK_CLASS}
          >
            {listingTitle ?? 'this listing'}
          </Link>
        </p>
      </div>
      <StaleNotice isStale={thread.isStale} />
      <MessageList
        key={`${id}-messages`}
        messages={messages}
        side={side}
        otherPartyName={otherPartyName}
      />
      <ComposeMessage
        key={`${id}-compose`}
        conversationId={id}
        otherPartyName={otherPartyName}
      />
    </main>
  )
}
