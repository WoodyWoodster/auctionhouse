import { PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { SECTION_TITLE_CLASS, SUBSECTION_TITLE_CLASS } from '#/lib/layout'
import { SITE } from '#/lib/site'
import { cn } from '#/lib/utils'

const STEPS = [
  {
    title: 'Add finds from any shop',
    detail: 'Everything goes in one cart, whoever is selling it.',
  },
  {
    title: 'Pay once',
    detail: 'You see one total, shipping included, before you pay.',
  },
  {
    title: 'Each seller ships to you',
    detail: `You are covered until it arrives: your payment is held, and you have ${PROBLEM_WINDOW_DAYS} days to tell us if something is wrong.`,
  },
] as const

const HEADING_ID = 'how-it-works-heading'

export function HowItWorks() {
  return (
    <section aria-labelledby={HEADING_ID}>
      <h2 id={HEADING_ID} className={SECTION_TITLE_CLASS}>
        How {SITE.name} works
      </h2>
      <ol className="mt-4 grid sm:mt-5 sm:grid-cols-3 sm:gap-8">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-4 border-t py-4 sm:flex-col sm:gap-2 sm:pb-0"
          >
            <span
              aria-hidden="true"
              className={cn(SUBSECTION_TITLE_CLASS, 'w-4 shrink-0 tabular-nums')}
            >
              {index + 1}
            </span>
            <div>
              <h3 className={SUBSECTION_TITLE_CLASS}>{step.title}</h3>
              <p className="mt-1 type-ui text-muted-foreground">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
