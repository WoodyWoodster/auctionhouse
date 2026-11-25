import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { PayoutSetupButton } from '#/components/sell/PayoutSetupButton'
import { Button } from '#/components/ui/button'
import { requireSeller } from '#/lib/marketplace/seller-loader'
import {
  describePayoutCheckFailure,
  refreshPayoutStatus,
} from '#/lib/marketplace/selling'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sell/onboarding/complete')({
  head: () => ({ meta: [{ title: pageTitle('Payout setup') }] }),
  loader: ({ location }) => requireSeller(location.href),
  component: OnboardingCompletePage,
})

function OnboardingCompletePage() {
  const router = useRouter()
  const [payable, setPayable] = useState<boolean | null>(null)
  const check = useApiAction({
    request: refreshPayoutStatus,
    describeFailure: describePayoutCheckFailure,
    onSuccess: async (isPayable) => {
      setPayable(isPayable)
      await router.invalidate()
    },
  })
  const { run } = check
  const isChecking = check.isRunning || (payable === null && check.error === null)

  useEffect(() => {
    void run()
    // The status is checked once when Stripe sends the seller back; rechecks are manual.
  }, [])

  return (
    <section className="flex max-w-prose flex-col items-start gap-4">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Payout setup
      </h1>
      <div role="status" className="text-lg">
        {isChecking ? <p>Checking your payout setup with Stripe…</p> : null}
        {!isChecking && payable === true ? (
          <p>Payouts are active. You can publish your listings now.</p>
        ) : null}
        {!isChecking && payable === false && check.error === null ? (
          <p>
            Payouts are not active yet. Stripe still needs some details from
            you, or is still reviewing what you sent.
          </p>
        ) : null}
      </div>
      <FormAlert message={check.error} />
      {!isChecking && payable === true ? (
        <Button asChild size="lg" className="h-11 px-4">
          <Link to={ROUTES.sell}>Go to your listings</Link>
        </Button>
      ) : null}
      {!isChecking && payable !== true ? (
        <>
          {payable === false ? (
            <PayoutSetupButton label="Continue payout setup" />
          ) : null}
          <Button
            variant="outline"
            size="lg"
            onClick={check.run}
            className="h-11 px-4"
          >
            Check again
          </Button>
        </>
      ) : null}
    </section>
  )
}
