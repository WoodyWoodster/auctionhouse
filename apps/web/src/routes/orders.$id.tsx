import { OrderStatus } from '@auctionhouse/domain'
import {
  Link,
  createFileRoute,
  notFound,
  useRouter,
} from '@tanstack/react-router'
import { ArrowLeftIcon, CircleCheckIcon } from 'lucide-react'
import { useCallback } from 'react'
import { PostalAddress } from '#/components/marketplace/PostalAddress'
import { PaymentPending } from '#/components/orders/PaymentPending'
import { PurchaseCard } from '#/components/orders/PurchaseCard'
import { requireSignedIn } from '#/lib/auth/redirect'
import { formatDate } from '@auctionhouse/api-client'
import { getOrder } from '#/lib/marketplace/orders.functions'
import { reviewState } from '#/lib/marketplace/reviews'
import { formatMoney } from '@auctionhouse/api-client'
import {
  NARROW_CONTAINER_CLASS,
  PAGE_TITLE_CLASS,
  QUIET_CARD_CLASS,
  TEXT_LINK_CLASS,
} from '#/lib/layout'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

const BACK_LINK_CLASS = cn(
  TEXT_LINK_CLASS,
  'inline-flex min-h-11 items-center gap-1.5 text-sm',
)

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
    <main
      className={cn(
        NARROW_CONTAINER_CLASS,
        'flex flex-1 flex-col gap-6 py-6 sm:py-12',
      )}
    >
      <div>
        <Link to={ROUTES.orders} className={BACK_LINK_CLASS}>
          <ArrowLeftIcon aria-hidden="true" className="size-4" />
          All orders
        </Link>
        <h1 className={cn(PAGE_TITLE_CLASS, 'mt-2')}>
          Order from {formatDate(order.createdAt)}
        </h1>
        <p className="mt-1 text-muted-foreground tabular-nums">
          Total {formatMoney(order.totalMinorUnits, order.currency)}
          {subOrders.length > 1 ? `, in ${subOrders.length} shipments` : null}
        </p>
      </div>
      {order.status === OrderStatus.Pending ? (
        <PaymentPending recheck={recheck} />
      ) : null}
      {order.status === OrderStatus.Paid ? (
        <div
          className={cn(
            QUIET_CARD_CLASS,
            'grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-10 sm:p-6',
          )}
        >
          <p role="status" className="flex items-start gap-3 text-lg">
            <CircleCheckIcon
              aria-hidden="true"
              className="mt-1 size-5 shrink-0 text-primary"
            />
            Payment received. The seller has been told to ship your order.
          </p>
          <PostalAddress
            heading="Delivery address"
            address={order.deliveryAddress}
            missingNote="No delivery address was collected for this order."
          />
        </div>
      ) : null}
      {order.status === OrderStatus.Cancelled ? (
        <p
          role="status"
          className={cn(QUIET_CARD_CLASS, 'p-5 text-lg sm:p-6')}
        >
          This order was cancelled before payment, so you were not charged.
        </p>
      ) : null}
      <ul className="flex flex-col gap-4">
        {subOrders.map((subOrder, index) => (
          <PurchaseCard
            key={subOrder.id}
            subOrder={subOrder}
            lines={lines.filter((line) => line.subOrderId === subOrder.id)}
            currency={order.currency}
            review={reviewState(subOrder, reviewedSubOrderIds)}
            position={
              subOrders.length > 1
                ? `Shipment ${index + 1} of ${subOrders.length}, sent by its own seller`
                : null
            }
          />
        ))}
      </ul>
    </main>
  )
}
