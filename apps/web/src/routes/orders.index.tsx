import { Link, createFileRoute } from '@tanstack/react-router'
import { PackageIcon } from 'lucide-react'
import { OrderRow } from '#/components/orders/OrderRow'
import { EmptyState } from '#/components/site/EmptyState'
import { Button } from '#/components/ui/button'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getOrders } from '#/lib/marketplace/orders.functions'
import { NARROW_CONTAINER_CLASS, PAGE_TITLE_CLASS } from '#/lib/layout'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/orders/')({
  head: () => ({ meta: [{ title: pageTitle('Orders') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getOrders(), location.href),
  component: OrdersPage,
})

function OrdersPage() {
  const orders = Route.useLoaderData()

  return (
    <main className={cn(NARROW_CONTAINER_CLASS, 'flex-1 py-6 sm:py-12')}>
      <h1 className={PAGE_TITLE_CLASS}>Your orders</h1>
      {orders.length === 0 ? (
        <EmptyState
          icon={PackageIcon}
          title="You have not bought anything yet"
          className="mt-6"
          actions={
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link to={ROUTES.home}>Browse listings</Link>
            </Button>
          }
        >
          When you buy something, its payment, shipping and delivery status
          show up here.
        </EmptyState>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </ul>
      )}
    </main>
  )
}
