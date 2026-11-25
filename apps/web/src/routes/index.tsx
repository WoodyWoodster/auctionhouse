import { createFileRoute, getRouteApi } from '@tanstack/react-router'
import { ListingsEmptyState } from '#/components/site/ListingsEmptyState'
import { SITE } from '#/lib/site'

const rootRoute = getRouteApi('__root__')

export const Route = createFileRoute('/')({ component: HomePage })

function HomePage() {
  const user = rootRoute.useLoaderData()

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6">
      <section className="py-14 sm:py-24">
        <h1 className="max-w-3xl font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
          {SITE.description}
        </h1>
      </section>
      <section aria-labelledby="listings-heading" className="border-t py-12 sm:py-16">
        <h2
          id="listings-heading"
          className="mb-10 font-display text-2xl font-bold tracking-tight"
        >
          Listings
        </h2>
        <ListingsEmptyState isSignedIn={user !== null} />
      </section>
    </main>
  )
}
