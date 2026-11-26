import {
  formatDate,
  type ReviewSummary,
  type ShopReview,
} from '@auctionhouse/api-client'
import { useState } from 'react'
import { Modal, Pressable, ScrollView, View } from 'react-native'
import {
  describeRating,
  ratingLabel,
  reviewCountLabel,
  showsRating,
} from '@/components/marketplace/rating'
import { StarRating } from '@/components/marketplace/star-rating'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { ListRow } from '@/components/ui/list-row'
import { HAIRLINE, LAYOUT, PRESSED_OPACITY, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { FACT_SEPARATOR } from './seller-facts'

const TITLE = 'Reviews from buyers'
const ELIGIBILITY_NOTE =
  'Only buyers whose order was delivered can leave a review.'

interface ShopReviewsProps {
  summary: ReviewSummary
  reviews: readonly ShopReview[]
}

function summaryLabel(summary: ReviewSummary): string {
  return showsRating(summary)
    ? describeRating(summary)
    : reviewCountLabel(summary.count)
}

function ReviewItem({ review }: { review: ShopReview }) {
  const theme = useTheme()
  return (
    <View
      style={{
        gap: SPACE.sm,
        paddingVertical: SPACE.lg,
        borderBottomWidth: HAIRLINE,
        borderBottomColor: theme.border,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.sm }}>
        <StarRating rating={review.rating} />
        <AppText
          variant="ui"
          weight="medium"
          tabular
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          {ratingLabel(review.rating)}
        </AppText>
      </View>
      {review.body === '' ? null : <AppText selectable>{review.body}</AppText>}
      <AppText variant="small" tone="muted" tabular>
        {review.buyerName}
        {FACT_SEPARATOR}
        {formatDate(review.createdAt)}
      </AppText>
    </View>
  )
}

function ReviewList({
  summary,
  reviews,
  onClose,
}: ShopReviewsProps & { onClose: () => void }) {
  const theme = useTheme()
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: LAYOUT.gutter,
          paddingTop: SPACE.lg,
          paddingBottom: SPACE.sm,
          borderBottomWidth: HAIRLINE,
          borderBottomColor: theme.border,
        }}
      >
        <AppText variant="titleLg">{TITLE}</AppText>
        <Button label="Close" variant={BUTTON_VARIANT.quiet} onPress={onClose} />
      </View>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: LAYOUT.gutter,
          paddingTop: SPACE.lg,
          paddingBottom: SPACE.xxl,
        }}
      >
        <View style={{ gap: SPACE.xs }}>
          <AppText weight="medium" tabular>
            {summaryLabel(summary)}
          </AppText>
          <AppText variant="small" tone="muted">
            {ELIGIBILITY_NOTE}
          </AppText>
        </View>
        {reviews.map((review) => (
          <ReviewItem key={review.id} review={review} />
        ))}
      </ScrollView>
    </View>
  )
}

export function ShopReviews({ summary, reviews }: ShopReviewsProps) {
  const theme = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  if (reviews.length === 0) {
    return null
  }
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${TITLE}, ${summaryLabel(summary)}`}
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => ({
          borderTopWidth: HAIRLINE,
          borderBottomWidth: HAIRLINE,
          borderColor: theme.border,
          opacity: pressed ? PRESSED_OPACITY : 1,
        })}
      >
        <ListRow
          label={TITLE}
          {...(showsRating(summary)
            ? {}
            : { detail: reviewCountLabel(summary.count) })}
        />
      </Pressable>
      <Modal
        visible={isOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsOpen(false)}
      >
        {isOpen ? (
          <ReviewList
            summary={summary}
            reviews={reviews}
            onClose={() => setIsOpen(false)}
          />
        ) : null}
      </Modal>
    </>
  )
}
