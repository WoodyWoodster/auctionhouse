import { createFileRoute } from '@tanstack/react-router'
import { OrdersView } from '#/components/orders/OrdersView'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getOrders } from '#/lib/marketplace/orders.functions'
import { pageTitle } from '#/lib/site'

export const Route = createFileRoute('/orders/')({
  head: () => ({ meta: [{ title: pageTitle('Orders') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getOrders(), location.href),
  component: OrdersPage,
})

function OrdersPage() {
  return <OrdersView orders={Route.useLoaderData()} />
}
