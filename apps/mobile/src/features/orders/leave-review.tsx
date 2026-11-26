import { API_ERROR } from '@auctionhouse/api-client'
import { MAX_REVIEW_LENGTH } from '@auctionhouse/domain'
import { useState } from 'react'
import { View } from 'react-native'
import { ratingLabel, RATINGS } from '@/components/marketplace/rating'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { CHOICE_MODE, ChoiceList } from '@/components/ui/choice-list'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { SPACE } from '@/theme/tokens'
import { validateReviewBody } from './order-rules'
import { useLeaveReview } from './queries'

interface LeaveReviewProps {
  subOrderId: string
  isReviewed: boolean
}

export function LeaveReview({ subOrderId, isReviewed }: LeaveReviewProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [rating, setRating] = useState<number | null>(null)
  const [body, setBody] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const review = useLeaveReview(subOrderId)
  const alreadyReviewed =
    isReviewed || review.isDone || review.failure?.code === API_ERROR.reviewExists

  function submit() {
    const problem = rating === null ? 'Choose a rating.' : validateReviewBody(body)
    setFieldError(problem)
    if (problem === null && rating !== null) {
      review.run({ rating, body: body.trim() })
    }
  }

  if (alreadyReviewed) {
    return (
      <AppText variant="ui" tone="muted" accessibilityLiveRegion="polite">
        You reviewed this purchase. Thank you.
      </AppText>
    )
  }
  if (!isOpen) {
    return (
      <Button
        label="Leave a review"
        variant={BUTTON_VARIANT.outline}
        onPress={() => setIsOpen(true)}
      />
    )
  }
  return (
    <View style={{ gap: SPACE.md }}>
      <ChoiceList
        label="Rating"
        mode={CHOICE_MODE.single}
        choices={RATINGS.map((value) => ({
          value: String(value),
          label: ratingLabel(value),
        }))}
        selected={rating === null ? [] : [String(rating)]}
        onToggle={(value) => setRating(Number(value))}
      />
      <TextField
        label="Review (optional)"
        value={body}
        onChangeText={setBody}
        multiline
        maxLength={MAX_REVIEW_LENGTH}
      />
      <Notice message={fieldError ?? review.error} />
      <Button
        label="Post review"
        busyLabel="Posting"
        size={BUTTON_SIZE.lg}
        busy={review.isRunning}
        onPress={submit}
      />
      <Button
        label="Cancel"
        variant={BUTTON_VARIANT.quiet}
        onPress={() => setIsOpen(false)}
      />
    </View>
  )
}
