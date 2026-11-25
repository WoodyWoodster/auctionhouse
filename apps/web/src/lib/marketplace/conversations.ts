export const CONVERSATION_SIDE = { buyer: 'buyer', seller: 'seller' } as const
export type ConversationSide =
  (typeof CONVERSATION_SIDE)[keyof typeof CONVERSATION_SIDE]

export const CONVERSATION_ROLE: Record<ConversationSide, string> = {
  [CONVERSATION_SIDE.buyer]: 'the buyer',
  [CONVERSATION_SIDE.seller]: 'the seller',
}

export const OTHER_SIDE: Record<ConversationSide, ConversationSide> = {
  [CONVERSATION_SIDE.buyer]: CONVERSATION_SIDE.seller,
  [CONVERSATION_SIDE.seller]: CONVERSATION_SIDE.buyer,
}

export function unreadLabel(count: number): string {
  return count === 1 ? '1 unread conversation' : `${count} unread conversations`
}
