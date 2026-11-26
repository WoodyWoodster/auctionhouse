import { ProgressSteps } from '#/components/marketplace/ProgressSteps'
import { Button } from '#/components/ui/button'
import { PANEL_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
import {
  PAYOUT_TIMING_SHORT,
  SELL_ANCHOR,
  SELLER_NEXT_STEP,
  type SellerNextStep as NextStep,
  type SellerSetup,
} from '#/lib/marketplace/seller-setup'
import type { Seller } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { PayoutSetupButton } from './PayoutSetupButton'

type PendingStep = Exclude<NextStep, typeof SELLER_NEXT_STEP.none>

const HEADING_ID = 'seller-next-step-heading'

const COPY: Record<PendingStep, { title: string; body: string }> = {
  [SELLER_NEXT_STEP.payouts]: {
    title: 'Set up payouts',
    body: 'Stripe handles payouts for Krimsy and asks for your bank and identity details. You can save drafts now. A listing cannot go on sale until Stripe has them.',
  },
  [SELLER_NEXT_STEP.firstListing]: {
    title: 'List your first item',
    body: 'Payouts are ready. Fill in the listing form, save it as a draft, then publish it so buyers can find it.',
  },
  [SELLER_NEXT_STEP.publish]: {
    title: 'Publish your draft',
    body: 'Your draft is saved, but buyers cannot see it yet. Check its photos, then press Publish.',
  },
}

interface SellerNextStepProps {
  seller: Seller
  setup: SellerSetup
  next: PendingStep
}

export function SellerNextStep({ seller, setup, next }: SellerNextStepProps) {
  const copy = COPY[next]

  return (
    <section
      aria-labelledby={HEADING_ID}
      className={cn(
        PANEL_CLASS,
        'grid gap-x-10 gap-y-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start',
      )}
    >
      <div className="flex flex-col items-start gap-4">
        <div className="max-w-prose">
          <p className="type-caption text-muted-foreground">Next step</p>
          <h2 id={HEADING_ID} className="mt-1 type-title-md">
            {copy.title}
          </h2>
          <p className="mt-2 type-ui text-muted-foreground">{copy.body}</p>
        </div>
        {next === SELLER_NEXT_STEP.payouts ? (
          <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
            <PayoutSetupButton
              label={
                seller.hasStartedPayoutSetup
                  ? 'Continue payout setup'
                  : 'Set up payouts'
              }
            />
            <a
              href={`#${SELL_ANCHOR.newListing}`}
              className={cn(
                TEXT_LINK_CLASS,
                'inline-flex min-h-10 items-center text-sm',
              )}
            >
              Draft a listing first
            </a>
          </div>
        ) : (
          <Button asChild>
            <a
              href={`#${
                next === SELLER_NEXT_STEP.publish
                  ? SELL_ANCHOR.listings
                  : SELL_ANCHOR.newListing
              }`}
            >
              {next === SELLER_NEXT_STEP.publish
                ? 'Go to your draft'
                : 'Start your first listing'}
            </a>
          </Button>
        )}
        {next === SELLER_NEXT_STEP.payouts ? (
          <p className="type-small text-muted-foreground">
            {PAYOUT_TIMING_SHORT}
          </p>
        ) : null}
      </div>
      <ProgressSteps
        label="Steps to your first sale"
        steps={setup.steps}
        className="order-first lg:order-none"
      />
    </section>
  )
}
