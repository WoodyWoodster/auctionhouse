import { createFileRoute, getRouteApi, notFound } from '@tanstack/react-router'
import { BuyPanel } from '#/components/listings/BuyPanel'
import { ListingGallery } from '#/components/listings/ListingGallery'
import { CONDITION_LABEL } from '#/lib/marketplace/labels'
import { getListingPage } from '#/lib/marketplace/listings.functions'
import { CONTAINER_CLASS } from '#/lib/layout'
import { pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

const META_DESCRIPTION_MAX_LENGTH = 160
const FALLBACK_TITLE = 'Listing'
const SHARE_IMAGE_PROPERTY = 'og:image'

const rootRoute = getRouteApi('__root__')

export const Route = createFileRoute('/listings/$id')({
  loader: async ({ params }) => {
    const page = await getListingPage({ data: params.id })
    if (page === null) {
      throw notFound()
    }
    return page
  },
  head: ({ loaderData }) => ({
    meta:
      loaderData === undefined
        ? [{ title: pageTitle(FALLBACK_TITLE) }]
        : [
            { title: pageTitle(loaderData.listing.title) },
            {
              name: 'description',
              content: loaderData.listing.description.slice(
                0,
                META_DESCRIPTION_MAX_LENGTH,
              ),
            },
            ...(loaderData.shareImageUrl === null
              ? []
              : [
                  {
                    property: SHARE_IMAGE_PROPERTY,
                    content: loaderData.shareImageUrl,
                  },
                ]),
          ],
  }),
  component: ListingPage,
})

function ListingPage() {
  const { listing } = Route.useLoaderData()
  const { user, cart } = rootRoute.useLoaderData()
  const hasPhotos = listing.images.length > 0
  const buyPanel = (
    <BuyPanel
      listing={listing}
      isSignedIn={user !== null}
      isInCart={cart?.listingIds.includes(listing.id) ?? false}
    />
  )

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-10 sm:py-16')}>
      <article
        className={cn(
          'grid gap-8 md:gap-x-14',
          hasPhotos
            ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:grid-rows-[auto_1fr_auto]'
            : 'md:grid-cols-[minmax(0,1fr)_20rem] md:grid-rows-[auto_1fr]',
        )}
      >
        {hasPhotos ? (
          <div className="md:col-start-1 md:row-span-2 md:row-start-1">
            <ListingGallery
              key={listing.id}
              title={listing.title}
              images={listing.images}
            />
          </div>
        ) : null}
        <header className={hasPhotos ? 'md:col-start-2' : 'md:col-start-1'}>
          <h1
            className={cn(
              'font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance',
              !hasPhotos && 'sm:text-5xl',
            )}
          >
            {listing.title}
          </h1>
          <p className="mt-3 text-muted-foreground">
            Condition: {CONDITION_LABEL[listing.condition]}
          </p>
        </header>
        {hasPhotos ? (
          <div className="md:col-start-2 md:row-start-2">{buyPanel}</div>
        ) : null}
        <p className="max-w-prose text-lg whitespace-pre-line md:col-start-1">
          {listing.description}
        </p>
        {hasPhotos ? null : (
          <div className="md:col-start-2 md:row-span-2 md:row-start-1 md:pt-2">
            {buyPanel}
          </div>
        )}
      </article>
    </main>
  )
}
