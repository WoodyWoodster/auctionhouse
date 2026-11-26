import { StarIcon } from 'lucide-react'
import { showsRating } from '#/lib/marketplace/ratings'
import {
  averageRatingLabel,
  reviewCountLabel,
} from '#/lib/marketplace/reviews'
import type { ReviewSummary } from '@auctionhouse/api-client'

export function RatingSummary({ summary }: { summary: ReviewSummary }) {
  const average = showsRating(summary) ? averageRatingLabel(summary) : null
  if (average === null) {
    return null
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap tabular-nums">
      <StarIcon
        aria-hidden="true"
        className="size-4 fill-star text-star"
      />
      Rated {average} ({reviewCountLabel(summary.count)})
    </span>
  )
}
