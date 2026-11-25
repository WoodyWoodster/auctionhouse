import { useLayoutEffect, useRef } from 'react'
import type { ConversationSide } from '@auctionhouse/api-client'
import type { ConversationMessage } from '@auctionhouse/api-client'
import { MessageItem } from './MessageItem'

const PINNED_WITHIN_PX = 80
const OWN_SENDER_NAME = 'You'

interface MessageListProps {
  messages: readonly ConversationMessage[]
  side: ConversationSide
  otherPartyName: string
}

export function MessageList({
  messages,
  side,
  otherPartyName,
}: MessageListProps) {
  const logRef = useRef<HTMLDivElement>(null)
  const isPinnedRef = useRef(true)
  const latest = messages.at(-1)
  const latestId = latest?.id ?? null
  const isLatestOwn = latest?.sentBy === side

  useLayoutEffect(() => {
    const log = logRef.current
    if (log !== null && latestId !== null && (isPinnedRef.current || isLatestOwn)) {
      log.scrollTop = log.scrollHeight
      isPinnedRef.current = true
    }
  }, [latestId, isLatestOwn])

  function trackPinned() {
    const log = logRef.current
    if (log !== null) {
      isPinnedRef.current =
        log.scrollHeight - log.scrollTop - log.clientHeight <= PINNED_WITHIN_PX
    }
  }

  return (
    <div
      ref={logRef}
      role="log"
      aria-label={`Messages with ${otherPartyName}`}
      tabIndex={0}
      onScroll={trackPinned}
      className="max-h-[60vh] min-h-40 overflow-y-auto rounded-2xl border bg-card p-4 shadow-control outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5"
    >
      {messages.length === 0 ? (
        <p className="text-muted-foreground">
          No messages yet. Write the first one below.
        </p>
      ) : (
        <ol className="flex flex-col gap-4">
          {messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              isOwn={message.sentBy === side}
              senderName={
                message.sentBy === side ? OWN_SENDER_NAME : otherPartyName
              }
            />
          ))}
        </ol>
      )}
    </div>
  )
}
