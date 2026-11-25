import { createFileRoute } from '@tanstack/react-router'
import { VerticalTiles } from '#/components/catalogue/VerticalTiles'
import { ListingGrid } from '#/components/listings/ListingGrid'
import { ListingsEmptyState } from '#/components/site/ListingsEmptyState'
import { CONTAINER_CLASS } from '#/lib/layout'
import { getHomePage } from '#/lib/marketplace/browse.functions'
import { SITE } from '#/lib/site'
import { cn } from '#/lib/utils'

const SECTION_HEADING_CLASS =
  'mb-8 font-display text-2xl font-bold tracking-tight'

export const Route = createFileRoute('/')({
  loader: () => getHomePage(),
  component: HomePage,
})

function HomePage() {
  const { verticals, listings } = Route.useLoaderData()

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1')}>
      <section className="py-14 sm:py-20">
        <h1 className="max-w-3xl font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
          {SITE.description}
        </h1>
      </section>
      {verticals.length === 0 ? null : (
        <section aria-labelledby="browse-heading" className="border-t py-12">
          <h2 id="browse-heading" className={SECTION_HEADING_CLASS}>
            Where to start
          </h2>
          <VerticalTiles verticals={verticals} />
        </section>
      )}
      <section aria-labelledby="listings-heading" className="border-t py-12 sm:py-16">
        <h2 id="listings-heading" className={SECTION_HEADING_CLASS}>
          Newest listings
        </h2>
        {listings.length === 0 ? (
          <ListingsEmptyState />
        ) : (
          <ListingGrid listings={listings} />
        )}
      </section>
    </main>
  )
}
