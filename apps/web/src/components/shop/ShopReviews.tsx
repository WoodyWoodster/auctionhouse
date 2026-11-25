import { MAX_RATING } from '@auctionhouse/domain'
import { StarIcon } from 'lucide-react'
import { RatingSummary } from '#/components/marketplace/RatingSummary'
import { formatDate } from '@auctionhouse/api-client'
import { QUIET_CARD_CLASS, SECTION_TITLE_CLASS } from '#/lib/layout'
import { ratingLabel } from '#/lib/marketplace/reviews'
import type { ReviewSummary, ShopReview } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'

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
                ? 'fill-tag text-tag'
                : 'fill-muted text-border-strong',
            )}
          />
        ))}
      </span>
      <span className="text-sm font-semibold tabular-nums">
        {ratingLabel(rating)}
      </span>
    </span>
  )
}

export function ShopReviews({ summary, reviews }: ShopReviewsProps) {
  return (
    <section aria-labelledby="shop-reviews-heading">
      <h2 id="shop-reviews-heading" className={SECTION_TITLE_CLASS}>
        Reviews from buyers
      </h2>
      <p className="mt-1 text-muted-foreground">
        <RatingSummary summary={summary} />
        {reviews.length === 0
          ? '. Reviews come from buyers after their order is delivered.'
          : null}
      </p>
      {reviews.length === 0 ? null : (
        <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className={cn(QUIET_CARD_CLASS, 'flex flex-col gap-2 p-5')}
            >
              <Stars rating={review.rating} />
              {review.body === '' ? null : (
                <p className="max-w-prose break-words whitespace-pre-wrap">
                  {review.body}
                </p>
              )}
              <p className="mt-auto pt-1 text-sm text-muted-foreground">
                {review.buyerName},{' '}
                <time dateTime={review.createdAt}>
                  {formatDate(review.createdAt)}
                </time>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
