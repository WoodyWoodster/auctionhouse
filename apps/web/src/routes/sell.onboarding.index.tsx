import { createFileRoute } from '@tanstack/react-router'
import { LoaderCircleIcon } from 'lucide-react'
import { useEffect } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { PayoutSetupPanel } from '#/components/sell/PayoutSetupPanel'
import { Button } from '#/components/ui/button'
import { requireSeller } from '#/lib/marketplace/seller-loader'
import { usePayoutSetup } from '#/lib/marketplace/use-payout-setup'
import { pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sell/onboarding/')({
  head: () => ({ meta: [{ title: pageTitle('Payout setup') }] }),
  loader: ({ location }) => requireSeller(location.href),
  component: RestartOnboardingPage,
})

function RestartOnboardingPage() {
  const progress = Route.useLoaderData()
  const setup = usePayoutSetup()
  const { run } = setup

  useEffect(() => {
    void run()
    // The link is requested once when the page opens; retries are manual.
  }, [])

  return (
    <PayoutSetupPanel progress={progress}>
      {setup.error === null ? (
        <p role="status" className="flex items-start gap-3 text-lg">
          <LoaderCircleIcon
            aria-hidden="true"
            className="mt-1 size-5 shrink-0 animate-spin text-primary"
          />
          Your setup link expired. Getting a new one and sending you back to
          Stripe…
        </p>
      ) : (
        <>
          <FormAlert message={setup.error} />
          <Button
            size="lg"
            onClick={setup.run}
            disabled={setup.isRunning}
            className="h-12 px-6 text-base"
          >
            Try again
          </Button>
        </>
      )}
    </PayoutSetupPanel>
  )
}
