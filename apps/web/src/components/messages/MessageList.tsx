import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ConversationSide } from '@auctionhouse/api-client'
import type { ConversationMessage } from '@auctionhouse/api-client'
import { MessageItem } from './MessageItem'
import { isSameDay, isWithinGroupWindow } from './message-time'
import { useViewerTimeZone } from './viewer-time-zone'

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
  const timeZone = useViewerTimeZone()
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

  useEffect(() => {
    const log = logRef.current
    if (log === null) {
      return
    }
    const observer = new ResizeObserver(() => {
      if (isPinnedRef.current) {
        log.scrollTop = log.scrollHeight
      }
    })
    observer.observe(log)
    return () => observer.disconnect()
  }, [])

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
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 -outline-offset-2! sm:px-6 sm:py-6"
    >
      {messages.length === 0 ? (
        <p className="text-muted-foreground">
          No messages yet. Write the first one below.
        </p>
      ) : (
        <ol className="flex flex-col">
          {messages.map((message, index) => {
            const previous = messages[index - 1]
            const startsDay =
              previous === undefined ||
              !isSameDay(previous.createdAt, message.createdAt, timeZone)
            const startsGroup =
              startsDay ||
              previous.sentBy !== message.sentBy ||
              !isWithinGroupWindow(previous.createdAt, message.createdAt)
            return (
              <MessageItem
                key={message.id}
                message={message}
                isOwn={message.sentBy === side}
                senderName={
                  message.sentBy === side ? OWN_SENDER_NAME : otherPartyName
                }
                startsDay={startsDay}
                startsGroup={startsGroup}
                timeZone={timeZone}
              />
            )
          })}
        </ol>
      )}
    </div>
  )
}
