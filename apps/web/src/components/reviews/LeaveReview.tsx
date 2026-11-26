import { StarIcon } from 'lucide-react'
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
        className="flex items-center gap-2 rounded-sm type-ui text-muted-foreground"
      >
        <StarIcon
          aria-hidden="true"
          className="size-4 shrink-0 fill-star text-star"
        />
        {wasJustReviewed
          ? "Thank you. Your review is now on the seller's shop page."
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
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
        >
          Review this seller
        </Button>
      )}
    </div>
  )
}
