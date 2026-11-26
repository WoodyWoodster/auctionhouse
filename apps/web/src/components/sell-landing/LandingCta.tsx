import { Heading } from '#/components/common/Heading'
import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { LANDING_ANCHOR } from './landing-anchors'
import { StartSellingAction } from './StartSellingAction'

export function LandingCta({ signedIn }: { signedIn: boolean }) {
  return (
    <section
      aria-labelledby="landing-cta-heading"
      className="border-t bg-surface"
    >
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-col gap-x-16 gap-y-6 py-12 sm:py-16 lg:flex-row lg:items-center lg:justify-between',
        )}
      >
        <div className="max-w-xl">
          <Heading id="landing-cta-heading" level={2} size="xl">
            Open your shop
          </Heading>
          <p className="mt-3 text-muted-foreground">
            A shop takes two answers: its name, and whether you sell as a
            private individual or a business. Listing is free.
          </p>
        </div>
        <StartSellingAction
          signedIn={signedIn}
          id={LANDING_ANCHOR.finalAction}
          className="self-start lg:self-center"
        />
      </div>
    </section>
  )
}
