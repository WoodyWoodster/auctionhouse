import { useAnnouncement } from '#/lib/forms/use-announcement'
import type { FlaggedMessage } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { AdminTable } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'
import {
  FLAGGED_MESSAGE_COLUMNS,
  FlaggedMessageRow,
} from './FlaggedMessageRow'

const COUNT_NOTE = 'held'

function summary(messages: readonly FlaggedMessage[]): string {
  if (messages.length === 0) {
    return 'No messages have been flagged.'
  }
  return `The ${messages.length} most recent messages flagged by automated screening. Deliver any that were held by mistake.`
}

interface FlaggedMessagesProps {
  messages: readonly FlaggedMessage[]
  count: number
}

export function FlaggedMessages({ messages, count }: FlaggedMessagesProps) {
  const notice = useAnnouncement<HTMLParagraphElement>()

  return (
    <AdminSection
      id={ADMIN_SECTION.flaggedMessages}
      count={count}
      countNote={COUNT_NOTE}
      summary={summary(messages)}
      notice={notice.message}
      noticeRef={notice.targetRef}
    >
      {messages.length === 0 ? null : (
        <AdminTable
          caption="Messages flagged by automated screening"
          columns={FLAGGED_MESSAGE_COLUMNS}
          className="min-w-3xl"
        >
          {messages.map((message) => (
            <FlaggedMessageRow
              key={message.messageId}
              message={message}
              onResolved={notice.announce}
            />
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
