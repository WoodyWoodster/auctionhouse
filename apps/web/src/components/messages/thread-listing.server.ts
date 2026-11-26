import {
  API_PATH,
  readConversationBody,
  readListingBody,
} from '@auctionhouse/api-client'
import { findAuthed, findPublic } from '#/lib/marketplace/api.server'
import type { ThreadListing } from './thread-listing'

export async function loadThreadListing(
  conversationId: string,
): Promise<ThreadListing | null> {
  try {
    const found = await findAuthed(
      API_PATH.conversation(conversationId),
      readConversationBody,
    )
    if (!found.signedIn || found.value === null) {
      return null
    }
    const listing = await findPublic(
      API_PATH.listing(found.value.listingId),
      readListingBody,
    )
    if (listing === null) {
      return null
    }
    return {
      priceMinorUnits: listing.priceMinorUnits,
      currency: listing.currency,
      status: listing.status,
      imageUrl: listing.images[0]?.url ?? null,
    }
  } catch {
    return null
  }
}
