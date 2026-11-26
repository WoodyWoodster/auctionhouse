import type { ReviewSummary } from '@auctionhouse/api-client'

const MIN_REVIEWS_FOR_RATING = 3

export function showsRating(summary: ReviewSummary): boolean {
  return summary.count >= MIN_REVIEWS_FOR_RATING && summary.average !== null
}
