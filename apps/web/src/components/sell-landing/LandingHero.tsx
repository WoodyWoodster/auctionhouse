import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Heading } from '#/components/common/Heading'
import { Button } from '#/components/ui/button'
import { signInSearch } from '#/lib/auth/redirect'
import { CONTAINER_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { LANDING_ANCHOR } from './landing-anchors'
import { SELLER_TERMS } from './seller-terms'
import { StartSellingAction } from './StartSellingAction'

interface LandingHeroProps {
  signedIn: boolean
  children: ReactNode
}

export function LandingHero({ signedIn, children }: LandingHeroProps) {
  return (
    <section
      aria-labelledby="sell-landing-heading"
      className={cn(
        CONTAINER_CLASS,
        'grid gap-x-16 gap-y-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-center lg:py-16',
      )}
    >
      <div className="max-w-xl">
        <Heading id="sell-landing-heading" level={1} size="display">
          Sell for one {SELLER_TERMS.feePercent} fee.
        </Heading>
        <p className="mt-4 type-body-lg text-muted-foreground">
          No listing fee. You pay {SELLER_TERMS.feePercent} of the sale, item
          plus shipping, only when an item sells. Buyers pay no fee, and you are
          paid when the order is delivered.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {signedIn ? null : (
            <StartSellingAction
              signedIn={signedIn}
              id={LANDING_ANCHOR.heroAction}
            />
          )}
          <Button asChild variant="outline" size="lg">
            <a href={`#${LANDING_ANCHOR.fees}`}>See the fees</a>
          </Button>
        </div>
        {signedIn ? null : (
          <p className="mt-4 type-ui text-muted-foreground">
            Already have an account?{' '}
            <Link
              to={ROUTES.signIn}
              search={signInSearch(ROUTES.sell)}
              className={TEXT_LINK_CLASS}
            >
              Sign in
            </Link>
          </p>
        )}
      </div>
      {children}
    </section>
  )
}
