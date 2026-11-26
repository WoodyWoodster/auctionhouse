import { Link, createFileRoute } from '@tanstack/react-router'
import { PlusIcon, StoreIcon } from 'lucide-react'
import { BecomeSellerForm } from '#/components/sell/BecomeSellerForm'
import { NewListingForm } from '#/components/sell/NewListingForm'
import { PayoutStatus } from '#/components/sell/PayoutStatus'
import { SellerListings } from '#/components/sell/SellerListings'
import { SellNav } from '#/components/sell/SellNav'
import { SellerNextStep } from '#/components/sell/SellerNextStep'
import { ShippingProfiles } from '#/components/sell/ShippingProfiles'
import { Button } from '#/components/ui/button'
import { requireSignedIn } from '#/lib/auth/redirect'
import { PAGE_TITLE_CLASS } from '#/lib/layout'
import { TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import {
  SELL_ANCHOR,
  SELLER_NEXT_STEP,
  describeSellerSetup,
} from '#/lib/marketplace/seller-setup'
import { getSellerDashboard } from '#/lib/marketplace/sellers.functions'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/sell/')({
  head: () => ({ meta: [{ title: pageTitle('Sell') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getSellerDashboard(), location.href),
  component: SellPage,
})

function SellPage() {
  const { seller, listings, catalogue, shippingProfiles } =
    Route.useLoaderData()

  if (seller === null) {
    return <BecomeSellerForm />
  }

  const setup = describeSellerSetup(seller, listings)
  const hasListings = listings.length > 0

  return (
    <>
      <SellNav />
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className={PAGE_TITLE_CLASS}>{seller.displayName}</h1>
          <p className="mt-1 text-muted-foreground">
            Your shop on Krimsy, selling as{' '}
            {TRADER_STATUS_LABEL[seller.traderStatus].toLowerCase()}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline" size="lg" className="h-11 px-4">
            <Link to={ROUTES.shop} params={{ id: seller.id }}>
              <StoreIcon aria-hidden="true" />
              View your shop
            </Link>
          </Button>
          {hasListings ? (
            <Button asChild variant="outline" size="lg" className="h-11 px-4">
              <a href={`#${SELL_ANCHOR.newListing}`}>
                <PlusIcon aria-hidden="true" />
                New listing
              </a>
            </Button>
          ) : null}
        </div>
      </header>
      {setup.next === SELLER_NEXT_STEP.none ? (
        <PayoutStatus />
      ) : (
        <SellerNextStep seller={seller} setup={setup} next={setup.next} />
      )}
      <div
        className={cn(
          'grid gap-10 lg:items-start lg:gap-x-12',
          hasListings
            ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,31rem)] lg:grid-rows-[auto_1fr]'
            : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]',
        )}
      >
        {hasListings ? <SellerListings listings={listings} /> : null}
        <NewListingForm
          catalogue={catalogue}
          shippingProfiles={shippingProfiles}
          isFirst={!hasListings}
          className={cn(hasListings && 'lg:col-start-2 lg:row-span-2 lg:row-start-1')}
        />
        <ShippingProfiles
          profiles={shippingProfiles}
          className={cn(hasListings && 'lg:col-start-1')}
        />
      </div>
    </>
  )
}
