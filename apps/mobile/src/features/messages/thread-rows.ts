import type { ConversationMessage } from '@auctionhouse/api-client'
import { isSameDay } from './message-time'

const GROUP_WINDOW_MS = 5 * 60_000

export interface ThreadRow {
  message: ConversationMessage
  startsDay: boolean
  startsGroup: boolean
}

function isWithinGroupWindow(earlier: string, later: string): boolean {
  return new Date(later).getTime() - new Date(earlier).getTime() <= GROUP_WINDOW_MS
}

export function threadRows(messages: readonly ConversationMessage[]): ThreadRow[] {
  return messages.map((message, index) => {
    const previous = messages[index - 1]
    const startsDay =
      previous === undefined || !isSameDay(previous.createdAt, message.createdAt)
    return {
      message,
      startsDay,
      startsGroup:
        startsDay ||
        previous.sentBy !== message.sentBy ||
        !isWithinGroupWindow(previous.createdAt, message.createdAt),
    }
  })
}
