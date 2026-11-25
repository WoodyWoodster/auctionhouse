import { Link, createFileRoute } from '@tanstack/react-router'
import { OrderRow } from '#/components/orders/OrderRow'
import { Button } from '#/components/ui/button'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getOrders } from '#/lib/marketplace/orders.functions'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/orders/')({
  head: () => ({ meta: [{ title: pageTitle('Orders') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getOrders(), location.href),
  component: OrdersPage,
})

function OrdersPage() {
  const orders = Route.useLoaderData()

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Your orders
      </h1>
      {orders.length === 0 ? (
        <>
          <p className="mt-4 text-lg">You have not bought anything yet.</p>
          <Button asChild size="lg" className="mt-5 h-11 px-4">
            <Link to={ROUTES.home}>Browse listings</Link>
          </Button>
        </>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </ul>
      )}
    </main>
  )
}
