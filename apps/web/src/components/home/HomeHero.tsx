import { Link } from '@tanstack/react-router'
import type { GradedListing } from '@auctionhouse/api-client'
import { Button } from '#/components/ui/button'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES, SITE } from '#/lib/site'
import { cn } from '#/lib/utils'
import { OneCartPreview } from './OneCartPreview'

export function HomeHero({ listings }: { listings: readonly GradedListing[] }) {
  return (
    <section className="border-b">
      <div
        className={cn(
          CONTAINER_CLASS,
          'grid items-center gap-x-16 py-6 sm:py-8 lg:grid-cols-12 lg:py-5',
        )}
      >
        <div className="lg:col-span-7">
          <h1 className="type-display text-balance">
            One-of-a-kind finds. One checkout.
          </h1>
          <p className="mt-3 max-w-2xl type-body text-pretty text-muted-foreground sm:type-body-lg">
            Vintage, handmade and secondhand from independent sellers. Mix and
            match across shops, pay once, and you are covered until it arrives.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 sm:mt-6">
            <Button asChild variant="brand" size="lg">
              <Link to={ROUTES.search}>Start shopping</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to={ROUTES.sell}>Sell on {SITE.name}</Link>
            </Button>
          </div>
        </div>
        <OneCartPreview listings={listings} className="lg:col-span-5" />
      </div>
    </section>
  )
}
