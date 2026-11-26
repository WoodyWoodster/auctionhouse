import { SUBSECTION_TITLE_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { LandingSection, SECTION_LAYOUT } from './LandingSection'
import { SELLER_TERMS } from './seller-terms'

const STEPS = [
  {
    title: 'List it',
    detail:
      'Add photos, a title, a price and a shipping price. Listing is free, and you can save a draft before anything goes on sale.',
  },
  {
    title: 'It sells',
    detail:
      'A buyer adds your item to their cart, often next to items from other shops, and pays once. The sale reaches you after the payment has gone through.',
  },
  {
    title: 'Ship it',
    detail:
      'You get the delivery address. Send the parcel with the carrier you choose and enter the tracking number.',
  },
  {
    title: 'Get paid',
    detail: `You are paid when the buyer confirms delivery, or ${SELLER_TERMS.problemWindow} after the carrier reports it delivered.`,
  },
] as const

export function SellingSteps() {
  return (
    <LandingSection
      headingId="selling-steps-heading"
      title="How selling works"
      lede="Four steps from a photo to a payout."
      layout={SECTION_LAYOUT.stacked}
      onSurface
    >
      <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-4 border-t border-border-strong py-5 lg:flex-col lg:gap-2 lg:pb-0"
          >
            <span
              aria-hidden="true"
              className={cn(SUBSECTION_TITLE_CLASS, 'w-4 shrink-0 tabular-nums')}
            >
              {index + 1}
            </span>
            <div>
              <h3 className={SUBSECTION_TITLE_CLASS}>{step.title}</h3>
              <p className="mt-1 text-muted-foreground">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </LandingSection>
  )
}
