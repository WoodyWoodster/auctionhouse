import { Link } from '@tanstack/react-router'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { formatDateTime } from '@auctionhouse/api-client'
import type { ConversationSummary } from '@auctionhouse/api-client'
import { QUIET_CARD_CLASS } from '#/lib/layout'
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
        className={cn(
          QUIET_CARD_CLASS,
          'flex items-start gap-4 p-4 outline-none transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-card focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5',
          conversation.unread && 'border-border-strong',
        )}
      >
        <InitialAvatar name={conversation.otherPartyName} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className="font-display text-lg leading-snug font-bold">
              {conversation.otherPartyName}
            </span>
            <span className="flex items-center gap-3">
              {conversation.unread ? (
                <StatusBadge label="Unread" needsAction />
              ) : null}
              <time
                dateTime={conversation.lastMessageAt}
                className="text-sm text-muted-foreground tabular-nums"
              >
                {formatDateTime(conversation.lastMessageAt)}
              </time>
            </span>
          </span>
          <span className="truncate text-sm text-muted-foreground">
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
        </span>
      </Link>
    </li>
  )
}
