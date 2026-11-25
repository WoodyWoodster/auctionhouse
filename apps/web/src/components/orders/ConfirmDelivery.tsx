import { useRouter } from '@tanstack/react-router'
import { PackageCheckIcon } from 'lucide-react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import {
  confirmDelivery,
  describeConfirmFailure,
} from '#/lib/marketplace/buying'
import { useApiAction } from '#/lib/marketplace/use-api-action'

interface ConfirmDeliveryProps {
  subOrderId: string
  onConfirmed: () => void
}

export function ConfirmDelivery({
  subOrderId,
  onConfirmed,
}: ConfirmDeliveryProps) {
  const router = useRouter()
  const confirm = useApiAction({
    request: () => confirmDelivery(subOrderId),
    describeFailure: describeConfirmFailure,
    onSuccess: async () => {
      await router.invalidate()
      onConfirmed()
    },
    onFailure: () => router.invalidate(),
  })

  return (
    <div className="flex flex-col items-start gap-3 rounded-xl bg-primary-soft p-4 sm:p-5">
      <div>
        <p className="font-display text-lg font-bold tracking-tight">
          Has it arrived?
        </p>
        <p className="mt-1 max-w-prose text-sm">
          Confirm only when the item has arrived and is as described.
          Confirming pays the seller straight away and cannot be undone.
        </p>
      </div>
      <Button
        size="lg"
        onClick={confirm.run}
        disabled={confirm.isRunning}
        aria-busy={confirm.isRunning}
        className="h-12 w-full px-6 text-base sm:w-fit"
      >
        <PackageCheckIcon aria-hidden="true" />
        {confirm.isRunning ? 'Confirming…' : 'Confirm delivery'}
      </Button>
      <FormAlert message={confirm.error} />
    </div>
  )
}
