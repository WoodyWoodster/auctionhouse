import { SUBSECTION_TITLE_CLASS } from '#/lib/layout'
import { SITE } from '#/lib/site'
import { LandingSection } from './LandingSection'
import { SELLER_TERMS } from './seller-terms'

const REASONS = [
  {
    title: 'One cart across every shop',
    detail:
      'Buyers fill one cart from as many shops as they like and pay once. A buyer who came for another seller’s item can add yours to the same order.',
  },
  {
    title: 'No fee for the buyer',
    detail: `${SITE.name} adds nothing to your price and your shipping at checkout. The fee is yours alone, and it is ${SELLER_TERMS.feePercent}.`,
  },
  {
    title: 'Every sale shows its sums',
    detail: `Each sale lists the item price, the shipping, the ${SELLER_TERMS.feePercent} fee and exactly what you receive.`,
  },
  {
    title: 'A shop page of your own',
    detail:
      'Your listings sit together on one page under your shop name, with a link you can share.',
  },
] as const

export function SellingReasons() {
  return (
    <LandingSection
      headingId="selling-reasons-heading"
      title={`Why sell on ${SITE.name}`}
      lede="What is different about selling here."
    >
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {REASONS.map((reason) => (
          <li key={reason.title} className="border-t py-5">
            <h3 className={SUBSECTION_TITLE_CLASS}>{reason.title}</h3>
            <p className="mt-1 text-muted-foreground">{reason.detail}</p>
          </li>
        ))}
      </ul>
    </LandingSection>
  )
}
