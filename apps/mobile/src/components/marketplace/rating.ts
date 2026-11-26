import type { ReviewSummary } from '@auctionhouse/api-client'
import { MAX_RATING, MIN_RATING } from '@auctionhouse/domain'

const AVERAGE_FRACTION_DIGITS = 1
const MIN_REVIEWS_FOR_RATING = 3
const NEW_SELLER = 'New seller'

export const RATINGS: readonly number[] = Array.from(
  { length: MAX_RATING - MIN_RATING + 1 },
  (_, index) => MAX_RATING - index,
)

export function ratingLabel(rating: number): string {
  return `${rating} out of ${MAX_RATING}`
}

export function reviewCountLabel(count: number): string {
  return count === 1 ? '1 review' : `${count} reviews`
}

export function showsRating(summary: ReviewSummary): boolean {
  return summary.average !== null && summary.count >= MIN_REVIEWS_FOR_RATING
}

export function describeRating(summary: ReviewSummary): string {
  if (summary.average === null || !showsRating(summary)) {
    return NEW_SELLER
  }
  const average = Number(summary.average.toFixed(AVERAGE_FRACTION_DIGITS))
  return `Rated ${ratingLabel(average)} (${reviewCountLabel(summary.count)})`
}
