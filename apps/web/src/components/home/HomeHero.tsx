import type { GradedListing } from '@auctionhouse/api-client'
import { SearchForm } from '#/components/site/SearchForm'
import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { OneCartPreview } from './OneCartPreview'

export function HomeHero({ listings }: { listings: readonly GradedListing[] }) {
  return (
    <section className="border-b">
      <div
        className={cn(
          CONTAINER_CLASS,
          'grid items-center gap-x-16 gap-y-10 py-10 sm:py-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:py-20',
        )}
      >
        <div>
          <h1 className="max-w-2xl font-display text-[2.5rem] leading-[1.04] font-bold tracking-tight text-balance sm:text-6xl">
            Handmade, secondhand and music gear from independent sellers.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground sm:text-xl">
            Fill one cart from as many sellers as you like, then pay once.
          </p>
          <SearchForm
            variant="hero"
            label="Search all listings"
            placeholder="Search pedals, jackets, mugs"
            className="mt-8 max-w-2xl"
          />
        </div>
        <OneCartPreview listings={listings} />
      </div>
    </section>
  )
}
