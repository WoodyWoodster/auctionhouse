import {
  CONVERSATION_SIDE,
  type ConversationMessage,
  type ConversationSide,
} from '@auctionhouse/api-client'
import { describe, expect, it } from 'vitest'
import { threadRows } from './thread-rows'

function message(
  id: string,
  sentBy: ConversationSide,
  day: number,
  minute: number,
): ConversationMessage {
  return {
    id,
    sentBy,
    body: id,
    createdAt: new Date(2026, 10, day, 10, minute).toISOString(),
    held: false,
    paymentWarning: false,
  }
}

const { buyer, seller } = CONVERSATION_SIDE

describe('threadRows', () => {
  it('starts a day and a group at the first message', () => {
    expect(threadRows([message('a', buyer, 26, 0)])).toMatchObject([
      { startsDay: true, startsGroup: true },
    ])
  })

  it('keeps quick replies from one sender in a group', () => {
    const rows = threadRows([
      message('a', buyer, 26, 0),
      message('b', buyer, 26, 4),
      message('c', buyer, 26, 20),
    ])
    expect(rows.map((row) => row.startsGroup)).toEqual([true, false, true])
  })

  it('starts a group when the sender changes', () => {
    const rows = threadRows([message('a', buyer, 26, 0), message('b', seller, 26, 1)])
    expect(rows.map((row) => row.startsGroup)).toEqual([true, true])
    expect(rows.map((row) => row.startsDay)).toEqual([true, false])
  })

  it('starts a day when the calendar day changes', () => {
    const rows = threadRows([message('a', buyer, 25, 0), message('b', buyer, 26, 0)])
    expect(rows.map((row) => row.startsDay)).toEqual([true, true])
  })
})
