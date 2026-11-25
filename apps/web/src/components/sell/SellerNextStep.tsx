import { ArrowDownIcon } from 'lucide-react'
import { ProgressSteps } from '#/components/marketplace/ProgressSteps'
import { Button } from '#/components/ui/button'
import { CARD_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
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
    title: 'Next: tell Stripe where to pay you',
    body: 'Stripe handles payouts for Krimsy and asks for your bank and identity details. You can save drafts before you finish, but a listing cannot go on sale until Stripe has them.',
  },
  [SELLER_NEXT_STEP.firstListing]: {
    title: 'Next: list your first item',
    body: 'Payouts are ready. Fill in the listing form, save it as a draft, then publish it so buyers can find it.',
  },
  [SELLER_NEXT_STEP.publish]: {
    title: 'Next: publish your draft',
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
      className={cn(CARD_CLASS, 'flex flex-col gap-6 p-5 sm:p-7')}
    >
      <ProgressSteps
        label="Steps to your first sale"
        steps={setup.steps}
        className="max-w-2xl"
      />
      <div className="flex flex-col items-start gap-4 border-t pt-6">
        <div className="max-w-prose">
          <h2
            id={HEADING_ID}
            className="font-display text-2xl font-bold tracking-tight"
          >
            {copy.title}
          </h2>
          <p className="mt-2 text-muted-foreground">{copy.body}</p>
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
              className={cn(TEXT_LINK_CLASS, 'inline-flex min-h-12 items-center')}
            >
              Draft a listing first
            </a>
          </div>
        ) : (
          <Button asChild size="lg" className="h-12 px-6 text-base">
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
              <ArrowDownIcon aria-hidden="true" />
            </a>
          </Button>
        )}
        <p className="text-sm text-muted-foreground">{PAYOUT_TIMING_SHORT}</p>
      </div>
    </section>
  )
}
