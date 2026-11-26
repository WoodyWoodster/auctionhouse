import { Link } from '@tanstack/react-router'
import type { ConversationSummary } from '@auctionhouse/api-client'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { formatFullTime, formatInboxTime } from './message-time'
import type { ViewerTimeZone } from './viewer-time-zone'

const NO_MESSAGES = 'No messages yet'

interface ConversationRowProps {
  conversation: ConversationSummary
  isCurrent: boolean
  timeZone: ViewerTimeZone
}

export function ConversationRow({
  conversation,
  isCurrent,
  timeZone,
}: ConversationRowProps) {
  const isUnread = conversation.unread && !isCurrent

  return (
    <li>
      <Link
        to={ROUTES.conversation}
        params={{ id: conversation.id }}
        aria-current={isCurrent ? 'page' : undefined}
        className={cn(
          'flex items-start gap-3 px-4 py-3 -outline-offset-2! transition-colors hover:bg-surface sm:px-6 lg:px-4',
          isCurrent && 'bg-surface',
        )}
      >
        <InitialAvatar name={conversation.otherPartyName} size="small" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline justify-between gap-3">
            <span
              className={cn(
                'truncate type-ui',
                isUnread ? 'font-semibold' : 'font-medium',
              )}
            >
              {conversation.otherPartyName}
            </span>
            <time
              dateTime={conversation.lastMessageAt}
              title={formatFullTime(conversation.lastMessageAt, timeZone)}
              className="shrink-0 type-small text-muted-foreground tabular-nums"
            >
              {formatInboxTime(conversation.lastMessageAt, timeZone)}
            </time>
          </span>
          <span className="truncate type-small text-muted-foreground">
            {conversation.listingTitle}
          </span>
          <span className="flex items-center gap-2">
            <span
              className={cn(
                'min-w-0 flex-1 truncate type-ui',
                isUnread
                  ? 'font-medium text-foreground'
                  : 'text-muted-foreground',
              )}
            >
              {conversation.lastMessage ?? NO_MESSAGES}
            </span>
            {isUnread ? (
              <span className="flex shrink-0 items-center">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-primary"
                />
                <span className="sr-only">Unread</span>
              </span>
            ) : null}
          </span>
        </span>
      </Link>
    </li>
  )
}
