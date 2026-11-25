import { createFileRoute } from '@tanstack/react-router'
import { BecomeSellerForm } from '#/components/sell/BecomeSellerForm'
import { NewListingForm } from '#/components/sell/NewListingForm'
import { PayoutStatus } from '#/components/sell/PayoutStatus'
import { SellerListings } from '#/components/sell/SellerListings'
import { ShippingProfiles } from '#/components/sell/ShippingProfiles'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getSellerDashboard } from '#/lib/marketplace/sellers.functions'
import { pageTitle } from '#/lib/site'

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

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        {seller.displayName}
      </h1>
      <PayoutStatus seller={seller} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-12">
          <SellerListings listings={listings} />
          <ShippingProfiles profiles={shippingProfiles} />
        </div>
        <NewListingForm
          catalogue={catalogue}
          shippingProfiles={shippingProfiles}
        />
      </div>
    </>
  )
}
