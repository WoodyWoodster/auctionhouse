import { createFileRoute, notFound } from '@tanstack/react-router'
import { CatalogueBreadcrumb } from '#/components/catalogue/CatalogueBreadcrumb'
import { BuyPanel } from '#/components/listings/BuyPanel'
import { ListingContact } from '#/components/listings/ListingContact'
import { ListingDetails } from '#/components/listings/ListingDetails'
import { ListingGallery } from '#/components/listings/ListingGallery'
import { StickyBuyBar } from '#/components/listings/StickyBuyBar'
import { SellerLink } from '#/components/listings/SellerLink'
import { ListingStatus } from '@auctionhouse/domain'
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
  const isSignedIn = user !== null
  const isInCart = cart?.listingIds.includes(listing.id) ?? false
  const showStickyBar = !isOwnListing && listing.status === ListingStatus.Active
  const buyPanel = (
    <div className="flex flex-col gap-4">
      <BuyPanel
        listing={listing}
        isSignedIn={isSignedIn}
        isInCart={isInCart}
      />
      {isOwnListing ? null : (
        <ListingContact listing={listing} isSignedIn={isSignedIn} />
      )}
    </div>
  )

  return (
    <main
      className={cn(
        CONTAINER_CLASS,
        'flex-1 py-5 sm:py-10',
        showStickyBar && 'pb-28 md:pb-10',
      )}
    >
      {vertical === null ? null : (
        <CatalogueBreadcrumb
          vertical={vertical}
          trail={trail}
          endsOnCurrentPage={false}
        />
      )}
      <article
        className={cn(
          'mt-4 grid gap-x-12 gap-y-5 sm:mt-6 md:gap-y-6 lg:gap-x-16',
          hasPhotos
            ? 'md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:grid-rows-[auto_auto_1fr]'
            : 'md:grid-cols-[minmax(0,1fr)_24rem] md:grid-rows-[auto_1fr]',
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
          <h1 className="font-display text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">
            {listing.title}
          </h1>
          <div className="mt-3 flex flex-col gap-2 text-[0.9375rem] text-muted-foreground">
            <p className="flex items-center gap-2">
              <span className="sr-only">Condition:</span>
              <span className="inline-flex rounded-md bg-secondary px-2.5 py-1 text-sm font-semibold text-secondary-foreground">
                {listing.conditionLabel}
              </span>
              {conditionDescription === null ? null : (
                <span>{conditionDescription}</span>
              )}
            </p>
            {shop === null ? null : <SellerLink shop={shop} />}
          </div>
        </header>
        {hasPhotos ? (
          <div className="md:col-start-2 md:row-span-2 md:row-start-2">
            {buyPanel}
          </div>
        ) : null}
        <div
          className={cn(
            'flex flex-col gap-10 md:col-start-1 md:mt-4',
            hasPhotos && 'md:row-start-3',
          )}
        >
          <section aria-labelledby="description-heading" className="max-w-prose">
            <h2
              id="description-heading"
              className="font-display text-xl font-bold tracking-tight"
            >
              About this item
            </h2>
            <p className="mt-3 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </section>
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
      {showStickyBar ? (
        <StickyBuyBar
          listing={listing}
          isSignedIn={isSignedIn}
          isInCart={isInCart}
        />
      ) : null}
    </main>
  )
}
