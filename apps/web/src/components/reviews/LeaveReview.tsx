import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import { ReviewForm } from './ReviewForm'

interface LeaveReviewProps {
  subOrderId: string
  isReviewed: boolean
}

export function LeaveReview({ subOrderId, isReviewed }: LeaveReviewProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [wasJustReviewed, setWasJustReviewed] = useState(false)
  const trigger = useFocusRequest<HTMLButtonElement>()
  const thanks = useFocusRequest<HTMLParagraphElement>()

  function close() {
    setIsOpen(false)
    trigger.requestFocus()
  }

  function markReviewed() {
    setWasJustReviewed(true)
    thanks.requestFocus()
  }

  if (isReviewed || wasJustReviewed) {
    return (
      <p
        ref={thanks.targetRef}
        tabIndex={-1}
        role="status"
        className="rounded-sm text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {wasJustReviewed
          ? 'Thank you. Your review is now on the seller\'s shop page.'
          : 'You reviewed this seller.'}
      </p>
    )
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {isOpen ? (
        <ReviewForm
          subOrderId={subOrderId}
          onCancel={close}
          onReviewed={markReviewed}
        />
      ) : (
        <Button
          ref={trigger.targetRef}
          variant="outline"
          size="lg"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          className="h-11 px-4"
        >
          Leave a review
        </Button>
      )}
    </div>
  )
}
