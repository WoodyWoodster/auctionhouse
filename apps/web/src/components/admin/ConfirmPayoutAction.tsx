import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { describeHeldPayoutFailure } from '#/lib/marketplace/admin'
import {
  PAYOUT_ACTION_DETAILS,
  type PayoutAction,
  isAlreadyHandled,
} from '#/lib/marketplace/admin-actions'
import type { HeldPayout } from '@auctionhouse/api-client'
import { useApiAction } from '#/lib/marketplace/use-api-action'

interface ConfirmPayoutActionProps {
  payout: HeldPayout
  action: PayoutAction
  onCancel: () => void
  onResolved: (notice: string) => void
}

export function ConfirmPayoutAction({
  payout,
  action,
  onCancel,
  onResolved,
}: ConfirmPayoutActionProps) {
  const router = useRouter()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const details = PAYOUT_ACTION_DETAILS[action]
  const moving = useApiAction({
    request: () => details.send(payout.subOrderId),
    describeFailure: describeHeldPayoutFailure,
    onSuccess: async () => {
      onResolved(details.done(payout))
      await router.invalidate()
    },
    onFailure: async (failure) => {
      if (isAlreadyHandled(failure)) {
        onResolved(describeHeldPayoutFailure(failure))
      }
      await router.invalidate()
    },
  })

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  return (
    <div
      role="group"
      aria-label={details.trigger}
      aria-busy={moving.isRunning}
      className="flex max-w-prose flex-col gap-2 rounded-md border border-l-4 border-l-tag bg-muted/40 p-3"
    >
      <p className="font-medium">{details.question(payout)}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="destructive"
          onClick={moving.run}
          disabled={moving.isRunning}
        >
          {moving.isRunning ? details.running : details.confirm(payout)}
        </Button>
        <Button
          ref={cancelRef}
          variant="outline"
          onClick={onCancel}
          disabled={moving.isRunning}
        >
          Cancel
        </Button>
      </div>
      <FormAlert message={moving.error} />
    </div>
  )
}
