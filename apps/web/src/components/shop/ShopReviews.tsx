import { RatingSummary } from '#/components/marketplace/RatingSummary'
import { formatDate } from '@auctionhouse/api-client'
import { ratingLabel } from '#/lib/marketplace/reviews'
import type { ReviewSummary, ShopReview } from '@auctionhouse/api-client'

interface ShopReviewsProps {
  summary: ReviewSummary
  reviews: readonly ShopReview[]
}

export function ShopReviews({ summary, reviews }: ShopReviewsProps) {
  return (
    <section aria-labelledby="shop-reviews-heading">
      <h2
        id="shop-reviews-heading"
        className="font-display text-2xl font-bold tracking-tight"
      >
        Reviews from buyers
      </h2>
      <p className="mt-1 text-muted-foreground">
        <RatingSummary summary={summary} />
      </p>
      {reviews.length === 0 ? null : (
        <ul className="mt-4 divide-y border-y">
          {reviews.map((review) => (
            <li key={review.id} className="flex flex-col gap-1 py-4">
              <p className="font-bold tabular-nums">
                {ratingLabel(review.rating)}
              </p>
              {review.body === '' ? null : (
                <p className="max-w-prose break-words whitespace-pre-wrap">
                  {review.body}
                </p>
              )}
              <p className="text-sm text-muted-foreground">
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
