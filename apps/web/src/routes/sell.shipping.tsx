import { createFileRoute } from '@tanstack/react-router'
import { SellerPageHeader } from '#/components/sell/SellerPageHeader'
import { SellerShell } from '#/components/sell/SellerShell'
import { ShippingProfiles } from '#/components/sell/ShippingProfiles'
import { requireSellerShipping } from '#/components/sell/shipping-loader'
import { pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sell/shipping')({
  head: () => ({ meta: [{ title: pageTitle('Shipping') }] }),
  loader: ({ location }) => requireSellerShipping(location.href),
  component: ShippingPage,
})

function ShippingPage() {
  const shippingProfiles = Route.useLoaderData()

  return (
    <SellerShell>
      <SellerPageHeader
        title="Shipping profiles"
        description="A profile is a named shipping price you can reuse. Changing its price updates every draft and published listing that uses it."
      />
      <ShippingProfiles profiles={shippingProfiles} />
    </SellerShell>
  )
}
