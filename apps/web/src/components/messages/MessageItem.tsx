import type { ConversationMessage } from '@auctionhouse/api-client'
import { CircleSlashIcon } from 'lucide-react'
import { CALLOUT_TONE, Callout } from '#/components/common/Callout'
import { cn } from '#/lib/utils'
import {
  formatFullTime,
  formatMessageDay,
  formatMessageTime,
} from './message-time'
import type { ViewerTimeZone } from './viewer-time-zone'

interface MessageItemProps {
  message: ConversationMessage
  senderName: string
  isOwn: boolean
  startsDay: boolean
  startsGroup: boolean
  timeZone: ViewerTimeZone
}

export function MessageItem({
  message,
  senderName,
  isOwn,
  startsDay,
  startsGroup,
  timeZone,
}: MessageItemProps) {
  return (
    <li className={cn('flex flex-col', startsGroup ? 'mt-5 first:mt-0' : 'mt-1')}>
      {startsDay ? (
        <p className="mb-5 flex items-center gap-3 type-caption text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
          <time dateTime={message.createdAt}>
            {formatMessageDay(message.createdAt, timeZone)}
          </time>
        </p>
      ) : null}
      <div
        className={cn(
          'flex max-w-[85%] flex-col gap-1 sm:max-w-140',
          isOwn ? 'items-end self-end' : 'items-start self-start',
        )}
      >
        <p
          className={cn(
            'px-1 type-small text-muted-foreground tabular-nums',
            !startsGroup && 'sr-only',
          )}
        >
          <span className="sr-only">{senderName}, </span>
          <time
            dateTime={message.createdAt}
            title={formatFullTime(message.createdAt, timeZone)}
          >
            {formatMessageTime(message.createdAt, timeZone)}
          </time>
        </p>
        <p
          className={cn(
            'rounded-lg px-3.5 py-2 type-body break-words whitespace-pre-wrap',
            isOwn ? 'bg-secondary' : 'border bg-card',
            message.held && 'text-muted-foreground',
          )}
        >
          {message.body}
        </p>
        {message.held ? (
          <p
            role="status"
            className="flex max-w-prose items-start gap-1.5 px-1 type-small text-muted-foreground"
          >
            <CircleSlashIcon
              aria-hidden="true"
              className="mt-px size-4 shrink-0 text-warning"
            />
            <span>
              <span className="font-medium text-foreground">
                Not delivered.
              </span>{' '}
              Automatic screening held this message for review because it may
              break the rules. If staff clear it, it will be delivered.
            </span>
          </p>
        ) : null}
        {message.paymentWarning && !isOwn ? (
          <Callout tone={CALLOUT_TONE.warning} title="Pay only through Krimsy">
            This message may be asking you to pay outside Krimsy. Only pay
            through checkout here: payments made anywhere else are not covered
            if something goes wrong.
          </Callout>
        ) : null}
      </div>
    </li>
  )
}
