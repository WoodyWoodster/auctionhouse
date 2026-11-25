import {
  Link,
  createFileRoute,
  notFound,
  rootRouteId,
  useRouter,
} from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import { useEffect } from 'react'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { ComposeMessage } from '#/components/messages/ComposeMessage'
import { MessageList } from '#/components/messages/MessageList'
import { ErrorPage } from '#/components/site/PageMessage'
import { StaleNotice } from '#/components/site/StaleNotice'
import { requireSignedIn } from '#/lib/auth/redirect'
import {
  CONVERSATION_ROLE,
  OTHER_SIDE,
} from '@auctionhouse/api-client'
import { getConversationPage } from '#/lib/marketplace/messages.functions'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { NARROW_CONTAINER_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'
import { useShell } from '#/lib/use-shell'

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
    <main
      className={cn(
        NARROW_CONTAINER_CLASS,
        'flex flex-1 flex-col gap-5 py-6 sm:py-12',
      )}
    >
      <div>
        <Link
          to={ROUTES.messages}
          className={cn(
            TEXT_LINK_CLASS,
            'inline-flex min-h-11 items-center gap-1.5 text-sm',
          )}
        >
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          All messages
        </Link>
        <div className="mt-2 flex items-start gap-4">
          <InitialAvatar name={otherPartyName} />
          <div className="min-w-0">
            <h1 className="font-display text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">
              Conversation with {otherPartyName}
            </h1>
            <p className="mt-1 text-muted-foreground">
              You are {CONVERSATION_ROLE[side]}. About{' '}
              <Link
                to={ROUTES.listing}
                params={{ id: listingId }}
                className={TEXT_LINK_CLASS}
              >
                {listingTitle ?? 'this listing'}
              </Link>
            </p>
          </div>
        </div>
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
