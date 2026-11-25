import { createFileRoute } from '@tanstack/react-router'
import { ConversationRow } from '#/components/messages/ConversationRow'
import { ErrorPage } from '#/components/site/PageMessage'
import { StaleNotice } from '#/components/site/StaleNotice'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getConversations } from '#/lib/marketplace/messages.functions'
import { keepOnFailedRefresh, useLastLoaded } from '#/lib/refresh'
import { ROUTES, pageTitle } from '#/lib/site'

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
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Messages
      </h1>
      <StaleNotice isStale={inbox.isStale} />
      {inbox.value.length === 0 ? (
        <p className="mt-4 max-w-prose text-lg">
          You have no messages yet. To ask a seller a question, open a listing
          and choose Message the seller.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {inbox.value.map((conversation) => (
            <ConversationRow key={conversation.id} conversation={conversation} />
          ))}
        </ul>
      )}
    </main>
  )
}
