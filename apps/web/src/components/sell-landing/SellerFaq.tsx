import { ChevronDownIcon } from 'lucide-react'
import { SITE } from '#/lib/site'
import { LandingSection } from './LandingSection'
import { SELLER_TERMS } from './seller-terms'

const QUESTIONS = [
  {
    question: 'What does it cost to sell?',
    answer: `${SELLER_TERMS.feePercent} of each sale, worked out on the item price plus shipping, with a ${SELLER_TERMS.feeMinimum} minimum per order. There is no listing fee, and buyers pay no fee.`,
  },
  {
    question: 'When do I get paid?',
    answer: `When the buyer confirms delivery. If they do not confirm, you are paid ${SELLER_TERMS.problemWindow} after the carrier reports the parcel delivered. If neither happens, the order counts as delivered ${SELLER_TERMS.autoDelivery} after you ship and you are paid ${SELLER_TERMS.problemWindow} after that.`,
  },
  {
    question: 'Who pays for shipping?',
    answer: `The buyer. You set a shipping price on each listing, and you can save a price as a shipping profile to reuse. The buyer pays it with the item, it is part of your payout, and the ${SELLER_TERMS.feePercent} fee applies to it.`,
  },
  {
    question: 'What happens if a buyer reports a problem?',
    answer: `A buyer has ${SELLER_TERMS.problemWindow} after delivery to report one. Your payout for that sale is paused while ${SITE.name} staff review the report, and they either release the payout to you or refund the buyer.`,
  },
  {
    question: 'Can I write listings before I set up payouts?',
    answer:
      'Yes. You can save drafts straight after creating your shop. A listing cannot go on sale until Stripe has your bank and identity details.',
  },
  {
    question: 'Do I need to be a business?',
    answer:
      'No. When you create your shop you say whether you are selling as a private individual or as a business, and buyers see which.',
  },
  {
    question: 'What if my listing is removed?',
    answer:
      'Listings are screened automatically and can be reviewed by staff. If one of yours is removed you are told why, and you can ask for a review.',
  },
  {
    question: 'Can I list items I also sell somewhere else?',
    answer:
      'Yes. If an item sells elsewhere, take the listing off sale here so it cannot be bought twice.',
  },
] as const

export function SellerFaq() {
  return (
    <LandingSection headingId="seller-faq-heading" title="Questions sellers ask">
      <div className="border-b">
        {QUESTIONS.map((item) => (
          <details key={item.question} className="group border-t">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-3 font-medium [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDownIcon
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground group-open:rotate-180"
              />
            </summary>
            <p className="max-w-prose pb-5 text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </LandingSection>
  )
}
