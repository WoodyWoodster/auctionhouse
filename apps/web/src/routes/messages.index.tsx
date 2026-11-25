import { Link, createFileRoute } from '@tanstack/react-router'
import { MessagesSquareIcon } from 'lucide-react'
import { ConversationRow } from '#/components/messages/ConversationRow'
import { EmptyState } from '#/components/site/EmptyState'
import { ErrorPage } from '#/components/site/PageMessage'
import { StaleNotice } from '#/components/site/StaleNotice'
import { Button } from '#/components/ui/button'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getConversations } from '#/lib/marketplace/messages.functions'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { NARROW_CONTAINER_CLASS, PAGE_TITLE_CLASS } from '#/lib/layout'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/messages/')({
  head: () => ({ meta: [{ title: pageTitle('Messages') }] }),
  loader: ({ cause, location }) =>
    keepOnFailedRefresh(cause, async () =>
      requireSignedIn(await getConversations(), location.href),
    ),
  component: MessagesPage,
})

function MessagesPage() {
  const loaded = Route.useLoaderData()
  const inbox = useLastLoaded(loaded, ROUTES.messages)

  if (inbox.value === null) {
    return <ErrorPage />
  }

  return (
    <main className={cn(NARROW_CONTAINER_CLASS, 'flex-1 py-6 sm:py-12')}>
      <h1 className={PAGE_TITLE_CLASS}>Messages</h1>
      <StaleNotice isStale={inbox.isStale} />
      {inbox.value.length === 0 ? (
        <EmptyState
          icon={MessagesSquareIcon}
          title="No messages yet"
          className="mt-6"
          actions={
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link to={ROUTES.home}>Browse listings</Link>
            </Button>
          }
        >
          To ask a seller a question, open a listing and choose Message the
          seller. Their replies arrive here.
        </EmptyState>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {inbox.value.map((conversation) => (
            <ConversationRow key={conversation.id} conversation={conversation} />
          ))}
        </ul>
      )}
    </main>
  )
}
