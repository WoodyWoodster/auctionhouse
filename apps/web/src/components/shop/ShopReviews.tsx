import { MAX_RATING } from '@auctionhouse/domain'
import { StarIcon } from 'lucide-react'
import { RatingSummary } from '#/components/marketplace/RatingSummary'
import { formatDate } from '@auctionhouse/api-client'
import { SECTION_TITLE_CLASS } from '#/lib/layout'
import { showsRating } from '#/lib/marketplace/ratings'
import { ratingLabel, reviewCountLabel } from '#/lib/marketplace/reviews'
import type { ReviewSummary, ShopReview } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { SHOP_REVIEWS_ID } from './shop-facts'

const HEADING_ID = 'shop-reviews-heading'
const STAR_POSITIONS = Array.from({ length: MAX_RATING }, (_, index) => index + 1)

interface ShopReviewsProps {
  summary: ReviewSummary
  reviews: readonly ShopReview[]
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="flex gap-0.5">
        {STAR_POSITIONS.map((position) => (
          <StarIcon
            key={position}
            className={cn(
              'size-4',
              position <= rating
                ? 'fill-star text-star'
                : 'fill-secondary text-border-strong',
            )}
          />
        ))}
      </span>
      <span className="type-ui font-medium tabular-nums">
        {ratingLabel(rating)}
      </span>
    </span>
  )
}

export function ShopReviews({ summary, reviews }: ShopReviewsProps) {
  if (reviews.length === 0) {
    return null
  }

  return (
    <section
      id={SHOP_REVIEWS_ID}
      aria-labelledby={HEADING_ID}
      className="scroll-mt-24 border-t pt-8"
    >
      <h2 id={HEADING_ID} className={SECTION_TITLE_CLASS}>
        Reviews from buyers
      </h2>
      <p className="mt-1 type-ui text-muted-foreground">
        {showsRating(summary) ? (
          <RatingSummary summary={summary} />
        ) : (
          reviewCountLabel(summary.count)
        )}
        . Only buyers whose order was delivered can leave a review.
      </p>
      <ul className="mt-2 grid gap-x-12 md:grid-cols-2">
        {reviews.map((review) => (
          <li
            key={review.id}
            className="flex flex-col gap-2 border-b py-5"
          >
            <Stars rating={review.rating} />
            {review.body === '' ? null : (
              <p className="max-w-prose type-body break-words whitespace-pre-wrap">
                {review.body}
              </p>
            )}
            <p className="type-small text-muted-foreground">
              {review.buyerName}
              <span aria-hidden="true"> · </span>
              <time dateTime={review.createdAt}>
                {formatDate(review.createdAt)}
              </time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
