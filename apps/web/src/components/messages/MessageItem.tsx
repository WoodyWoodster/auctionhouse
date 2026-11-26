import { formatDateTime } from '@auctionhouse/api-client'
import type { ConversationMessage } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'

interface MessageItemProps {
  message: ConversationMessage
  senderName: string
  isOwn: boolean
}

export function MessageItem({ message, senderName, isOwn }: MessageItemProps) {
  return (
    <li
      className={cn(
        'flex max-w-[85%] flex-col gap-1 sm:max-w-[75%]',
        isOwn ? 'items-end self-end' : 'items-start self-start',
      )}
    >
      <p className="flex flex-wrap items-baseline gap-x-2 px-1 text-sm">
        <span className="font-semibold">{senderName}</span>
        <time
          dateTime={message.createdAt}
          className="text-muted-foreground tabular-nums"
        >
          {formatDateTime(message.createdAt)}
        </time>
      </p>
      <p
        className={cn(
          'rounded-2xl px-4 py-2.5 break-words whitespace-pre-wrap',
          isOwn
            ? 'rounded-br-md bg-primary-soft'
            : 'rounded-bl-md bg-secondary',
          message.held && 'opacity-60',
        )}
      >
        {message.body}
      </p>
      {message.held ? (
        <p role="status" className="max-w-prose px-1 text-sm text-muted-foreground">
          Not delivered. Our screening held this message for review because it
          may break the rules. If staff clear it, it will be delivered.
        </p>
      ) : null}
      {message.paymentWarning && !isOwn ? (
        <p role="note" className="max-w-prose rounded-xl border border-l-4 border-l-tag bg-tag-soft px-3 py-2 text-sm">
          This message may be asking you to pay outside Krimsy. Only pay
          through checkout here: payments made anywhere else are not covered
          if something goes wrong.
        </p>
      ) : null}
    </li>
  )
}
