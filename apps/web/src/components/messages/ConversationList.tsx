import type { ConversationSummary } from '@auctionhouse/api-client'
import { Heading } from '#/components/common/Heading'
import { ConversationRow } from './ConversationRow'
import { useViewerTimeZone } from './viewer-time-zone'

const TITLE_LEVEL = { page: 1, pane: 2 } as const

interface ConversationListProps {
  conversations: readonly ConversationSummary[]
  currentId: string | null
}

export function ConversationList({
  conversations,
  currentId,
}: ConversationListProps) {
  const timeZone = useViewerTimeZone()
  const unreadCount = conversations.filter(
    (conversation) => conversation.unread && conversation.id !== currentId,
  ).length

  return (
    <>
      <div className="flex items-baseline justify-between gap-3 border-b px-4 pt-6 pb-3 sm:px-6 lg:px-4 lg:py-4">
        <Heading
          level={currentId === null ? TITLE_LEVEL.page : TITLE_LEVEL.pane}
          size={currentId === null ? 'lg' : 'md'}
        >
          Messages
        </Heading>
        {unreadCount === 0 ? null : (
          <p className="type-small text-muted-foreground tabular-nums">
            {unreadCount} unread
          </p>
        )}
      </div>
      <ul className="min-h-0 flex-1 divide-y overflow-y-auto border-b lg:border-b-0">
        {conversations.map((conversation) => (
          <ConversationRow
            key={conversation.id}
            conversation={conversation}
            isCurrent={conversation.id === currentId}
            timeZone={timeZone}
          />
        ))}
      </ul>
    </>
  )
}
