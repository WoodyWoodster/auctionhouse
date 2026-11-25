import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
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
  const setup = usePayoutSetup()
  const { run } = setup

  useEffect(() => {
    void run()
    // The link is requested once when the page opens; retries are manual.
  }, [])

  return (
    <section className="flex max-w-prose flex-col items-start gap-4">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Payout setup
      </h1>
      {setup.error === null ? (
        <p role="status" className="text-lg">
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
            className="h-11 px-4"
          >
            Try again
          </Button>
        </>
      )}
    </section>
  )
}
