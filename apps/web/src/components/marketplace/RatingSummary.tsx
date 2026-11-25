import {
  averageRatingLabel,
  reviewCountLabel,
} from '#/lib/marketplace/reviews'
import type { ReviewSummary } from '@auctionhouse/api-client'

export function RatingSummary({ summary }: { summary: ReviewSummary }) {
  const average = averageRatingLabel(summary)
  return average === null ? (
    <span>No reviews yet</span>
  ) : (
    <span className="tabular-nums">
      Rated {average} ({reviewCountLabel(summary.count)})
    </span>
  )
}
