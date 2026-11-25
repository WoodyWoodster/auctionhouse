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
        'flex max-w-[85%] flex-col gap-1 rounded-lg border p-3',
        isOwn ? 'self-end bg-muted' : 'self-start bg-card',
      )}
    >
      <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
        <span className="font-bold">{senderName}</span>
        <time
          dateTime={message.createdAt}
          className="text-muted-foreground tabular-nums"
        >
          {formatDateTime(message.createdAt)}
        </time>
      </p>
      <p className="break-words whitespace-pre-wrap">{message.body}</p>
    </li>
  )
}
