import { createFileRoute, getRouteApi, notFound } from '@tanstack/react-router'
import { BuyPanel } from '#/components/listings/BuyPanel'
import { ListingGallery } from '#/components/listings/ListingGallery'
import { CONDITION_LABEL } from '#/lib/marketplace/labels'
import { getListingPage } from '#/lib/marketplace/listings.functions'
import { pageTitle } from '#/lib/site'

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
  const user = rootRoute.useLoaderData()

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
      <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-14">
        <article>
          <ListingGallery
            key={listing.id}
            title={listing.title}
            images={listing.images}
          />
          <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
            {listing.title}
          </h1>
          <p className="mt-3 text-muted-foreground">
            Condition: {CONDITION_LABEL[listing.condition]}
          </p>
          <p className="mt-8 max-w-prose text-lg whitespace-pre-line">
            {listing.description}
          </p>
        </article>
        <div className="md:pt-2">
          <BuyPanel listing={listing} isSignedIn={user !== null} />
        </div>
      </div>
    </main>
  )
}
