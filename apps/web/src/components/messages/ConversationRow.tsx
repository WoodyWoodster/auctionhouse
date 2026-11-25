import { Link } from '@tanstack/react-router'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { formatDateTime } from '@auctionhouse/api-client'
import type { ConversationSummary } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

export function ConversationRow({
  conversation,
}: {
  conversation: ConversationSummary
}) {
  return (
    <li>
      <Link
        to={ROUTES.conversation}
        params={{ id: conversation.id }}
        className="flex flex-col gap-1 rounded-lg border bg-card p-5 outline-none hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <span className="font-display text-lg font-bold">
            {conversation.otherPartyName}
          </span>
          {conversation.unread ? (
            <StatusBadge label="Unread" needsAction />
          ) : null}
        </span>
        <span className="text-sm text-muted-foreground">
          About {conversation.listingTitle}
        </span>
        <span
          className={cn(
            'line-clamp-2 break-words',
            conversation.unread && 'font-bold',
          )}
        >
          {conversation.lastMessage}
        </span>
        <time
          dateTime={conversation.lastMessageAt}
          className="text-sm text-muted-foreground tabular-nums"
        >
          {formatDateTime(conversation.lastMessageAt)}
        </time>
      </Link>
    </li>
  )
}
