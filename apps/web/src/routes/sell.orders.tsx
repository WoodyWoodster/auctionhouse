import { Link, createFileRoute } from '@tanstack/react-router'
import { SaleCard } from '#/components/sell/SaleCard'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getSellerSales } from '#/lib/marketplace/sellers.functions'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sell/orders')({
  head: () => ({ meta: [{ title: pageTitle('Sales') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getSellerSales(), location.href),
  component: SalesPage,
})

function SalesPage() {
  const { isSeller, sales } = Route.useLoaderData()

  return (
    <>
      <h1 className="font-display text-3xl font-bold tracking-tight">Sales</h1>
      {sales.length === 0 ? (
        <p className="max-w-prose text-lg">
          {isSeller
            ? 'No sales yet. A sale appears here once a buyer has paid.'
            : 'You do not have a seller profile yet, so there are no sales. '}
          {isSeller ? null : (
            <Link
              to={ROUTES.sell}
              className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Start selling
            </Link>
          )}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {sales.map((sale) => (
            <SaleCard key={sale.subOrder.id} sale={sale} />
          ))}
        </ul>
      )}
    </>
  )
}
