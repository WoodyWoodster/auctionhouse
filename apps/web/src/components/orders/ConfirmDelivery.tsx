import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import {
  confirmDelivery,
  describeConfirmFailure,
} from '#/lib/marketplace/buying'
import { useApiAction } from '#/lib/marketplace/use-api-action'

export function ConfirmDelivery({ subOrderId }: { subOrderId: string }) {
  const router = useRouter()
  const confirm = useApiAction({
    request: () => confirmDelivery(subOrderId),
    describeFailure: describeConfirmFailure,
    onSuccess: () => router.invalidate(),
    onFailure: () => router.invalidate(),
  })

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="max-w-prose text-sm text-muted-foreground">
        Confirm only when the item has arrived. Confirming releases your
        payment to the seller.
      </p>
      <Button
        size="lg"
        onClick={confirm.run}
        disabled={confirm.isRunning}
        aria-busy={confirm.isRunning}
        className="h-11 px-4"
      >
        {confirm.isRunning ? 'Confirming…' : 'Confirm delivery'}
      </Button>
      <FormAlert message={confirm.error} />
    </div>
  )
}
