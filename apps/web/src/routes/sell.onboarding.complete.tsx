import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { CircleCheckIcon, ClockIcon, LoaderCircleIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { PayoutSetupButton } from '#/components/sell/PayoutSetupButton'
import { PayoutSetupPanel } from '#/components/sell/PayoutSetupPanel'
import { Button } from '#/components/ui/button'
import { requireSeller } from '#/lib/marketplace/seller-loader'
import {
  describePayoutCheckFailure,
  refreshPayoutStatus,
} from '#/lib/marketplace/selling'
import { PAYOUT_TIMING, SELL_ANCHOR } from '#/lib/marketplace/seller-setup'
import { useApiAction } from '#/lib/marketplace/use-api-action'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

const STATUS_ICON_CLASS = 'mt-0.5 size-5 shrink-0 text-muted-foreground'

export const Route = createFileRoute('/sell/onboarding/complete')({
  head: () => ({ meta: [{ title: pageTitle('Payout setup') }] }),
  loader: ({ location }) => requireSeller(location.href),
  component: OnboardingCompletePage,
})

function OnboardingCompletePage() {
  const router = useRouter()
  const progress = Route.useLoaderData()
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
  const hasListings = progress.listings.length > 0
  const isChecking = check.isRunning || (payable === null && check.error === null)

  useEffect(() => {
    void run()
    // The status is checked once when Stripe sends the seller back; rechecks are manual.
  }, [])

  return (
    <PayoutSetupPanel progress={progress}>
      <div role="status">
        {isChecking ? (
          <p className="flex items-start gap-3">
            <LoaderCircleIcon
              aria-hidden="true"
              className={cn(STATUS_ICON_CLASS, 'animate-spin')}
            />
            Checking your payout setup with Stripe…
          </p>
        ) : null}
        {!isChecking && payable === true ? (
          <>
            <p className="flex items-start gap-3 font-semibold">
              <CircleCheckIcon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-success"
              />
              Payouts are active. You can publish your listings now.
            </p>
            <p className="mt-3 max-w-prose text-muted-foreground">
              {PAYOUT_TIMING}
            </p>
          </>
        ) : null}
        {!isChecking && payable === false && check.error === null ? (
          <p className="flex items-start gap-3">
            <ClockIcon aria-hidden="true" className={STATUS_ICON_CLASS} />
            Payouts are not active yet. Stripe still needs some details from
            you, or is still reviewing what you sent.
          </p>
        ) : null}
      </div>
      <FormAlert message={check.error} />
      {!isChecking && payable === true ? (
        <Button asChild>
          <Link
            to={ROUTES.sell}
            hash={hasListings ? SELL_ANCHOR.listings : SELL_ANCHOR.newListing}
          >
            {hasListings ? 'Go to your listings' : 'List your first item'}
          </Link>
        </Button>
      ) : null}
      {!isChecking && payable !== true ? (
        <div className="flex flex-wrap items-start gap-3">
          {payable === false ? (
            <PayoutSetupButton label="Continue payout setup" />
          ) : null}
          <Button variant="outline" onClick={check.run}>
            Check again
          </Button>
        </div>
      ) : null}
    </PayoutSetupPanel>
  )
}
