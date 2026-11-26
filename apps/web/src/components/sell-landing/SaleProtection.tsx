import { AUTO_DELIVERY_DAYS, PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { ContentLink } from '#/components/content/ContentLink'
import { CONTENT_PAGE } from '#/components/content/content-pages'
import { SUBSECTION_TITLE_CLASS } from '#/lib/layout'
import { SITE } from '#/lib/site'
import { LandingSection } from './LandingSection'
import { SELLER_TERMS } from './seller-terms'

const LATEST_PAYOUT_DAYS = AUTO_DELIVERY_DAYS + PROBLEM_WINDOW_DAYS

const SIDES = [
  {
    title: 'For you',
    points: [
      'A sale reaches you only after the buyer’s payment has gone through.',
      `Your payout has a latest date: ${LATEST_PAYOUT_DAYS} days after you ship, unless the buyer reports a problem.`,
      `A report pauses your payout. It does not cancel it. ${SITE.name} staff review it and either release the payout to you or refund the buyer.`,
      'If a listing of yours is removed, you are told why and you can ask for a review.',
    ],
  },
  {
    title: 'For your buyers',
    points: [
      'You are paid only after their order is delivered, so they can buy from a shop they have not used before.',
      `They have ${SELLER_TERMS.problemWindow} after delivery to report a problem.`,
      'Listings and messages are screened automatically and can be reviewed by staff.',
      'Stripe processes every payment.',
    ],
  },
] as const

export function SaleProtection() {
  return (
    <LandingSection
      headingId="sale-protection-heading"
      title="What protects a sale"
      lede={
        <>
          The same rules cover both sides of every order.{' '}
          <ContentLink to={CONTENT_PAGE.buyerProtection.path}>
            {CONTENT_PAGE.buyerProtection.title} in full
          </ContentLink>
        </>
      }
    >
      <div className="grid gap-x-8 sm:grid-cols-2">
        {SIDES.map((side) => (
          <div key={side.title} className="border-t py-5">
            <h3 className={SUBSECTION_TITLE_CLASS}>{side.title}</h3>
            <ul className="mt-3 flex flex-col gap-3 text-muted-foreground">
              {side.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </LandingSection>
  )
}
