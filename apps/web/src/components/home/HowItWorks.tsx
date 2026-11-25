const STEPS = [
  {
    title: 'Add items from any seller',
    detail: 'A guitar from one shop and a mug from another go in the same cart.',
  },
  {
    title: 'Pay once',
    detail: 'One total, one secure payment on a page hosted by Stripe.',
  },
  {
    title: 'Each seller ships to you',
    detail: 'Sellers are paid after delivery, and you can report a problem.',
  },
] as const

const HEADING_ID = 'how-it-works-heading'

export function HowItWorks() {
  return (
    <section aria-labelledby={HEADING_ID} className="rounded-2xl bg-muted p-6 sm:p-10">
      <h2
        id={HEADING_ID}
        className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
      >
        One cart, many sellers
      </h2>
      <ol className="mt-6 grid gap-6 sm:grid-cols-3 sm:gap-10">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tag font-display text-lg font-bold text-tag-foreground"
            >
              {index + 1}
            </span>
            <p className="leading-snug">
              <span className="block font-semibold">{step.title}</span>
              <span className="mt-1 block text-[0.9375rem] text-muted-foreground">
                {step.detail}
              </span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
