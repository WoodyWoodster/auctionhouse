import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { usePayoutSetup } from '#/lib/marketplace/use-payout-setup'

export function PayoutSetupButton({ label }: { label: string }) {
  const setup = usePayoutSetup()

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        size="lg"
        onClick={setup.run}
        disabled={setup.isRunning}
        aria-busy={setup.isRunning}
        className="h-12 px-6 text-base"
      >
        {setup.isRunning ? 'Opening Stripe…' : label}
      </Button>
      <FormAlert message={setup.error} />
    </div>
  )
}
