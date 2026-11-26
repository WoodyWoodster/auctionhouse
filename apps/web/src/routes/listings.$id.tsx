import { Await, createFileRoute, notFound } from '@tanstack/react-router'
import { useRef } from 'react'
import { CatalogueBreadcrumb } from '#/components/catalogue/CatalogueBreadcrumb'
import { BuyPanel } from '#/components/listings/BuyPanel'
import { ListingDetails } from '#/components/listings/ListingDetails'
import { ListingGallery } from '#/components/listings/ListingGallery'
import { MessageSellerButton } from '#/components/listings/MessageSellerButton'
import { MoreFromSeller } from '#/components/listings/MoreFromSeller'
import { ReportListing } from '#/components/listings/ReportListing'
import { SellerBlock } from '#/components/listings/SellerBlock'
import { StickyBuyBar } from '#/components/listings/StickyBuyBar'
import { useIsOnScreen } from '#/components/listings/use-on-screen'
import { ListingStatus } from '@auctionhouse/domain'
import type { GradedListing } from '@auctionhouse/api-client'
import { getListingPage } from '#/lib/marketplace/listings.functions'
import { getShopPage } from '#/lib/marketplace/shops.functions'
import { serializeStructuredData } from '#/lib/marketplace/structured-data'
import { CONTAINER_CLASS, SECTION_TITLE_CLASS } from '#/lib/layout'
import { pageTitle } from '#/lib/site'
import { useShell } from '#/lib/use-shell'
import { cn } from '#/lib/utils'

const META_DESCRIPTION_MAX_LENGTH = 160
const FALLBACK_TITLE = 'Listing'
const SHARE_IMAGE_PROPERTY = 'og:image'
const STRUCTURED_DATA_TYPE = 'application/ld+json'
const MORE_FROM_SELLER_LIMIT = 8
const DESCRIPTION_HEADING_ID = 'description-heading'

async function loadMoreFromSeller(
  listing: GradedListing,
): Promise<GradedListing[]> {
  try {
    const shopPage = await getShopPage({
      data: { id: listing.sellerId, search: {} },
    })
    return (shopPage?.page.listings ?? [])
      .filter((other) => other.id !== listing.id)
      .slice(0, MORE_FROM_SELLER_LIMIT)
  } catch {
    return []
  }
}

export const Route = createFileRoute('/listings/$id')({
  loader: async ({ params }) => {
    const page = await getListingPage({ data: params.id })
    if (page === null) {
      throw notFound()
    }
    return { ...page, moreFromSeller: loadMoreFromSeller(page.listing) }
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
    moreFromSeller,
  } = Route.useLoaderData()
  const { user, cart } = useShell()
  const actionsRef = useRef<HTMLDivElement>(null)
  const isInlineActionOnScreen = useIsOnScreen(actionsRef)
  const isSignedIn = user !== null
  const isInCart = cart?.listingIds.includes(listing.id) ?? false
  const isForSale = listing.status === ListingStatus.Active
  const showStickyBar = !isOwnListing && isForSale

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 pt-3 pb-2 sm:pt-5 sm:pb-4')}>
      {vertical === null ? null : (
        <CatalogueBreadcrumb
          vertical={vertical}
          trail={trail}
          endsOnCurrentPage={false}
        />
      )}
      <article className="mt-2 grid grid-cols-1 gap-y-6 sm:mt-4 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:grid-rows-[auto_1fr] md:items-start md:gap-x-8 md:gap-y-10 lg:gap-x-12 xl:gap-x-16">
        <div className="min-w-0 md:col-start-1 md:row-start-1">
          <ListingGallery
            key={listing.id}
            title={listing.title}
            images={listing.images}
          />
        </div>
        <div className="min-w-0 md:sticky md:top-20 md:col-start-2 lg:top-22 md:row-span-2 md:row-start-1">
          <BuyPanel
            listing={listing}
            conditionDescription={conditionDescription}
            isSignedIn={isSignedIn}
            isInCart={isInCart}
            isOwnListing={isOwnListing}
            actionsRef={actionsRef}
          >
            {shop === null && isOwnListing ? null : (
              <SellerBlock shop={shop}>
                {isOwnListing ? null : (
                  <MessageSellerButton
                    listingId={listing.id}
                    isSignedIn={isSignedIn}
                  />
                )}
              </SellerBlock>
            )}
          </BuyPanel>
        </div>
        <div className="flex min-w-0 flex-col gap-8 border-t pt-6 sm:gap-10 md:col-start-1 md:row-start-2 md:border-t-0 md:pt-0">
          <section aria-labelledby={DESCRIPTION_HEADING_ID}>
            <h2 id={DESCRIPTION_HEADING_ID} className={SECTION_TITLE_CLASS}>
              Description
            </h2>
            <p className="mt-3 type-body whitespace-pre-line">
              {listing.description}
            </p>
          </section>
          <ListingDetails
            conditionLabel={listing.conditionLabel}
            details={details}
          />
          {isOwnListing || !isForSale ? null : (
            <div>
              <ReportListing
                key={listing.id}
                listingId={listing.id}
                isSignedIn={isSignedIn}
              />
            </div>
          )}
        </div>
      </article>
      {shop === null ? null : (
        <Await promise={moreFromSeller} fallback={null}>
          {(listings) => <MoreFromSeller shop={shop} listings={listings} />}
        </Await>
      )}
      {showStickyBar ? (
        <StickyBuyBar
          listing={listing}
          isInCart={isInCart}
          isHidden={isInlineActionOnScreen}
        />
      ) : null}
    </main>
  )
}
