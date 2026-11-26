import { useAnnouncement } from '#/lib/forms/use-announcement'
import type { FlaggedMessage } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { FlaggedMessageCard } from './FlaggedMessageCard'

function summary(messages: readonly FlaggedMessage[]): string {
  if (messages.length === 0) {
    return 'No messages have been flagged.'
  }
  const held = messages.filter((message) => message.held).length
  const heldPart =
    held === 0
      ? 'None are being held.'
      : `${held} held and not delivered: deliver any that were held by mistake.`
  return `The ${messages.length} most recent messages flagged by automated screening. ${heldPart}`
}

export function FlaggedMessages({
  messages,
}: {
  messages: readonly FlaggedMessage[]
}) {
  const notice = useAnnouncement<HTMLParagraphElement>()

  return (
    <AdminSection
      title="Flagged messages"
      summary={summary(messages)}
      notice={notice.message}
      noticeRef={notice.targetRef}
    >
      {messages.length === 0 ? null : (
        <ul className="rounded-md border">
          {messages.map((message) => (
            <FlaggedMessageCard
              key={message.messageId}
              message={message}
              onResolved={notice.announce}
            />
          ))}
        </ul>
      )}
    </AdminSection>
  )
}
