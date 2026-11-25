import { MAX_REVIEW_LENGTH } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { ChoiceField } from '#/components/forms/ChoiceField'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { focusNamedField } from '#/lib/forms/focus-field'
import { useForm } from '#/lib/forms/use-form'
import {
  RATINGS,
  describeReviewFailure,
  isAlreadyReviewed,
  leaveReview,
  ratingLabel,
} from '#/lib/marketplace/reviews'
import {
  validateRating,
  validateReviewBody,
} from '#/lib/marketplace/validation'

const FIELD = { rating: 'rating', body: 'body' } as const

const RATING_CHOICES = RATINGS.map((rating) => ({
  value: String(rating),
  label: ratingLabel(rating),
}))

interface ReviewFormProps {
  subOrderId: string
  onCancel: () => void
  onReviewed: () => void
}

export function ReviewForm({ subOrderId, onCancel, onReviewed }: ReviewFormProps) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const form = useForm({
    initialValues: { [FIELD.rating]: '', [FIELD.body]: '' },
    validators: {
      [FIELD.rating]: validateRating,
      [FIELD.body]: validateReviewBody,
    },
    submit: async ({ rating, body }) => {
      const result = await leaveReview(subOrderId, Number(rating), body.trim())
      return result.ok || isAlreadyReviewed(result.failure)
        ? null
        : describeReviewFailure(result.failure)
    },
    onSuccess: async () => {
      onReviewed()
      await router.invalidate()
    },
  })

  useEffect(() => {
    if (formRef.current !== null) {
      focusNamedField(formRef.current, FIELD.rating)
    }
  }, [])

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      className="w-full max-w-prose rounded-xl border bg-muted/50 p-4 sm:p-5"
    >
      <FieldGroup className="gap-4">
        <FormAlert message={form.formError} />
        <ChoiceField
          legend="Your rating of this seller"
          name={FIELD.rating}
          choices={RATING_CHOICES}
          value={form.values.rating}
          onChange={(value) => form.setValue(FIELD.rating, value)}
          disabled={form.isSubmitting}
          error={form.errors.rating}
        />
        <TextAreaField
          label="Your review (optional)"
          name={FIELD.body}
          value={form.values.body}
          onChange={(value) => form.setValue(FIELD.body, value)}
          disabled={form.isSubmitting}
          error={form.errors.body}
          maxLength={MAX_REVIEW_LENGTH}
          required={false}
          hint="Shown on the seller's shop page with your name. A review cannot be changed after you post it."
        />
        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            size="lg"
            disabled={form.isSubmitting}
            className="h-11 px-4"
          >
            {form.isSubmitting ? 'Posting…' : 'Post review'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={form.isSubmitting}
            className="h-11 px-4"
          >
            Cancel
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
