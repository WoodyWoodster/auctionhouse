import { Link } from '@tanstack/react-router'
import {
  MESSAGE_CONCERN_LABEL,
  formatDateTime,
} from '@auctionhouse/api-client'
import type { FlaggedMessage } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { AdminSection } from './AdminSection'

const LISTING_LINK_CLASS =
  'rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

function summary(count: number): string {
  if (count === 0) {
    return 'No messages have been flagged.'
  }
  const flagged = count === 1 ? '1 message' : `${count} most recent messages`
  return `${flagged} flagged by automated screening. They were still delivered.`
}

export function FlaggedMessages({
  messages,
}: {
  messages: readonly FlaggedMessage[]
}) {
  return (
    <AdminSection title="Flagged messages" summary={summary(messages.length)}>
      {messages.length === 0 ? null : (
        <ul className="rounded-md border">
          {messages.map((message) => (
            <li
              key={message.messageId}
              className="flex flex-col gap-2 border-b p-3 text-sm last:border-b-0"
            >
              <p className="font-bold">
                {message.concerns
                  .map((concern) => MESSAGE_CONCERN_LABEL[concern])
                  .join(', ')}
              </p>
              <p className="max-w-prose whitespace-pre-wrap">{message.body}</p>
              <dl className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
                <div className="flex gap-1.5">
                  <dt>From</dt>
                  <dd className="text-foreground">{message.senderName}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt>About</dt>
                  <dd className="text-foreground">
                    <Link
                      to={ROUTES.listing}
                      params={{ id: message.listingId }}
                      className={LISTING_LINK_CLASS}
                    >
                      {message.listingTitle}
                    </Link>
                  </dd>
                </div>
                <div className="flex gap-1.5">
                  <dt>Sent</dt>
                  <dd className="text-foreground tabular-nums">
                    <time dateTime={message.sentAt}>
                      {formatDateTime(message.sentAt)}
                    </time>
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </AdminSection>
  )
}
