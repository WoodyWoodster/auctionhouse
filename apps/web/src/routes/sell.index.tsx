import { createFileRoute } from '@tanstack/react-router'
import { BecomeSellerForm } from '#/components/sell/BecomeSellerForm'
import { NewListingForm } from '#/components/sell/NewListingForm'
import { PayoutStatus } from '#/components/sell/PayoutStatus'
import { SellerListings } from '#/components/sell/SellerListings'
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
  const { seller, listings } = Route.useLoaderData()

  if (seller === null) {
    return <BecomeSellerForm />
  }

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight">
        {seller.displayName}
      </h1>
      <PayoutStatus seller={seller} />
      <SellerListings listings={listings} />
      <NewListingForm />
    </>
  )
}
