import { Link, createFileRoute } from '@tanstack/react-router'
import { MessagesSquareIcon } from 'lucide-react'
import { ConversationList } from '#/components/messages/ConversationList'
import {
  MESSAGES_PANE,
  MessagesLayout,
} from '#/components/messages/MessagesLayout'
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

  if (inbox.value.length === 0) {
    return (
      <main className={cn(NARROW_CONTAINER_CLASS, 'flex-1 py-6 sm:py-12')}>
        <h1 className={PAGE_TITLE_CLASS}>Messages</h1>
        <StaleNotice isStale={inbox.isStale} />
        <EmptyState
          icon={MessagesSquareIcon}
          title="No messages yet"
          className="mt-6"
          actions={
            <Button asChild>
              <Link to={ROUTES.home}>Browse listings</Link>
            </Button>
          }
        >
          To ask a seller a question, open a listing and choose Message seller.
          Replies arrive here.
        </EmptyState>
      </main>
    )
  }

  return (
    <MessagesLayout
      mobilePane={MESSAGES_PANE.list}
      list={
        <>
          <ConversationList conversations={inbox.value} currentId={null} />
          <StaleNotice isStale={inbox.isStale} />
        </>
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-1 p-8 text-center">
        <MessagesSquareIcon
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-6 text-muted-foreground"
        />
        <p className="mt-2 type-title-sm">Select a conversation</p>
        <p className="type-ui text-muted-foreground">
          Choose one from the list to read it and reply.
        </p>
      </div>
    </MessagesLayout>
  )
}
