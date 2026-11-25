import { OrderStatus } from '@auctionhouse/domain'
import {
  Link,
  createFileRoute,
  notFound,
  useRouter,
} from '@tanstack/react-router'
import { useCallback } from 'react'
import { PostalAddress } from '#/components/marketplace/PostalAddress'
import { PaymentPending } from '#/components/orders/PaymentPending'
import { PurchaseCard } from '#/components/orders/PurchaseCard'
import { requireSignedIn } from '#/lib/auth/redirect'
import { formatDate } from '@auctionhouse/api-client'
import { getOrder } from '#/lib/marketplace/orders.functions'
import { reviewState } from '#/lib/marketplace/reviews'
import { formatMoney } from '@auctionhouse/api-client'
import { ROUTES, pageTitle } from '#/lib/site'

const BACK_LINK_CLASS =
  'rounded-sm text-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export const Route = createFileRoute('/orders/$id')({
  head: () => ({ meta: [{ title: pageTitle('Order') }] }),
  loader: async ({ params, location }) => {
    const details = requireSignedIn(
      await getOrder({ data: params.id }),
      location.href,
    )
    if (details === null) {
      throw notFound()
    }
    return details
  },
  component: OrderPage,
})

function OrderPage() {
  const { order, subOrders, lines, reviewedSubOrderIds } =
    Route.useLoaderData()
  const router = useRouter()
  const recheck = useCallback(
    () => router.invalidate({ filter: (match) => match.routeId === Route.id }),
    [router],
  )

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <div>
        <Link to={ROUTES.orders} className={BACK_LINK_CLASS}>
          All orders
        </Link>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
          Order from {formatDate(order.createdAt)}
        </h1>
        <p className="mt-1 text-muted-foreground tabular-nums">
          Total {formatMoney(order.totalMinorUnits, order.currency)}
        </p>
      </div>
      {order.status === OrderStatus.Pending ? (
        <PaymentPending recheck={recheck} />
      ) : null}
      {order.status === OrderStatus.Paid ? (
        <p role="status" className="text-lg">
          Payment received. The seller has been told to ship your order.
        </p>
      ) : null}
      {order.status === OrderStatus.Cancelled ? (
        <p role="status" className="text-lg">
          This order was cancelled before payment, so you were not charged.
        </p>
      ) : null}
      {order.status === OrderStatus.Paid ? (
        <PostalAddress
          heading="Delivery address"
          address={order.deliveryAddress}
          missingNote="No delivery address was collected for this order."
        />
      ) : null}
      <ul className="flex flex-col gap-4">
        {subOrders.map((subOrder) => (
          <PurchaseCard
            key={subOrder.id}
            subOrder={subOrder}
            lines={lines.filter((line) => line.subOrderId === subOrder.id)}
            currency={order.currency}
            review={reviewState(subOrder, reviewedSubOrderIds)}
          />
        ))}
      </ul>
    </main>
  )
}
