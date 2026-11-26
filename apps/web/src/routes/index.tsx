import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRightIcon } from 'lucide-react'
import { VerticalTiles } from '#/components/catalogue/VerticalTiles'
import { HomeHero } from '#/components/home/HomeHero'
import { HowItWorks } from '#/components/home/HowItWorks'
import { ListingGrid } from '#/components/listings/ListingGrid'
import { ListingsEmptyState } from '#/components/site/ListingsEmptyState'
import { CONTAINER_CLASS } from '#/lib/layout'
import { getHomePage } from '#/lib/marketplace/browse.functions'
import { DEPARTMENTS_ANCHOR, ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

const SECTION_HEADING_CLASS =
  'font-display text-2xl font-bold tracking-tight sm:text-3xl'

export const Route = createFileRoute('/')({
  loader: () => getHomePage(),
  component: HomePage,
})

function HomePage() {
  const { verticals, listings } = Route.useLoaderData()

  return (
    <main className="flex-1">
      <HomeHero listings={listings} />
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-col gap-14 pt-10 sm:gap-20 sm:pt-16',
        )}
      >
        {verticals.length === 0 ? null : (
          <section id={DEPARTMENTS_ANCHOR} aria-labelledby="browse-heading">
            <h2
              id="browse-heading"
              className={cn(SECTION_HEADING_CLASS, 'mb-6')}
            >
              Shop by department
            </h2>
            <VerticalTiles verticals={verticals} listings={listings} />
          </section>
        )}
        <HowItWorks />
        <section aria-labelledby="listings-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="listings-heading" className={SECTION_HEADING_CLASS}>
              Newest listings
            </h2>
            {listings.length === 0 ? null : (
              <Link
                to={ROUTES.search}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                See all listings
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            )}
          </div>
          {listings.length === 0 ? (
            <ListingsEmptyState />
          ) : (
            <ListingGrid listings={listings} />
          )}
        </section>
      </div>
    </main>
  )
}
