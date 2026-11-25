import { createFileRoute, notFound } from '@tanstack/react-router'
import { CatalogueBreadcrumb } from '#/components/catalogue/CatalogueBreadcrumb'
import { BuyPanel } from '#/components/listings/BuyPanel'
import { ListingContact } from '#/components/listings/ListingContact'
import { ListingDetails } from '#/components/listings/ListingDetails'
import { ListingGallery } from '#/components/listings/ListingGallery'
import { SellerLink } from '#/components/listings/SellerLink'
import { getListingPage } from '#/lib/marketplace/listings.functions'
import { serializeStructuredData } from '#/lib/marketplace/structured-data'
import { CONTAINER_CLASS } from '#/lib/layout'
import { pageTitle } from '#/lib/site'
import { useShell } from '#/lib/use-shell'
import { cn } from '#/lib/utils'

const META_DESCRIPTION_MAX_LENGTH = 160
const FALLBACK_TITLE = 'Listing'
const SHARE_IMAGE_PROPERTY = 'og:image'
const STRUCTURED_DATA_TYPE = 'application/ld+json'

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
    scripts:
      loaderData === undefined
        ? []
        : [
            {
              type: STRUCTURED_DATA_TYPE,
              children: serializeStructuredData(loaderData.structuredData),
            },
          ],
  }),
  component: ListingPage,
})

function ListingPage() {
  const {
    listing,
    vertical,
    trail,
    conditionDescription,
    details,
    shop,
    isOwnListing,
  } = Route.useLoaderData()
  const { user, cart } = useShell()
  const hasPhotos = listing.images.length > 0
  const buyPanel = (
    <div className="flex flex-col gap-4">
      <BuyPanel
        listing={listing}
        isSignedIn={user !== null}
        isInCart={cart?.listingIds.includes(listing.id) ?? false}
      />
      {isOwnListing ? null : (
        <ListingContact listing={listing} isSignedIn={user !== null} />
      )}
    </div>
  )

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 py-8 sm:py-12')}>
      {vertical === null ? null : (
        <CatalogueBreadcrumb
          vertical={vertical}
          trail={trail}
          endsOnCurrentPage={false}
        />
      )}
      <article
        className={cn(
          'mt-6 grid gap-8 md:gap-x-14',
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
          <div className="mt-3 flex flex-col gap-1 text-muted-foreground">
            <p>Condition: {listing.conditionLabel}</p>
            {shop === null ? null : <SellerLink shop={shop} />}
          </div>
        </header>
        {hasPhotos ? (
          <div className="md:col-start-2 md:row-start-2">{buyPanel}</div>
        ) : null}
        <div className="flex flex-col gap-10 md:col-start-1">
          <p className="max-w-prose text-lg whitespace-pre-line">
            {listing.description}
          </p>
          <ListingDetails
            conditionLabel={listing.conditionLabel}
            conditionDescription={conditionDescription}
            details={details}
          />
        </div>
        {hasPhotos ? null : (
          <div className="md:col-start-2 md:row-span-2 md:row-start-1 md:pt-2">
            {buyPanel}
          </div>
        )}
      </article>
    </main>
  )
}
