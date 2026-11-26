import { Link } from '@tanstack/react-router'
import { ArrowLeftIcon } from 'lucide-react'
import { formatDate } from '@auctionhouse/api-client'
import type { OrderPage } from '@auctionhouse/api-client'
import {
  CONTAINER_CLASS,
  PAGE_TITLE_CLASS,
  TEXT_LINK_CLASS,
} from '#/lib/layout'
import { reviewState } from '#/lib/marketplace/reviews'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { OrderNotice } from './OrderNotice'
import { OrderSummary } from './OrderSummary'
import { PurchaseCard } from './PurchaseCard'
import { orderContentsLabel } from './order-counts'

const BACK_LINK_CLASS = cn(
  TEXT_LINK_CLASS,
  'inline-flex min-h-11 items-center gap-1.5 type-ui',
)

interface OrderViewProps {
  details: OrderPage
  recheck: () => Promise<void>
}

export function OrderView({ details, recheck }: OrderViewProps) {
  const { order, subOrders, lines, reviewedSubOrderIds } = details

  return (
    <main className={cn(CONTAINER_CLASS, 'flex-1 pt-2 pb-10 sm:pt-6 sm:pb-16')}>
      <Link to={ROUTES.orders} className={BACK_LINK_CLASS}>
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        Orders
      </Link>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className={PAGE_TITLE_CLASS}>
          Order from {formatDate(order.createdAt)}
        </h1>
        <p className="text-muted-foreground tabular-nums">
          {orderContentsLabel(lines, subOrders.length)}
        </p>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-x-12">
        <div className="flex flex-col gap-4">
          <OrderNotice order={order} subOrders={subOrders} recheck={recheck} />
          <ul className="flex flex-col gap-4">
            {subOrders.map((subOrder, index) => (
              <PurchaseCard
                key={subOrder.id}
                subOrder={subOrder}
                lines={lines.filter((line) => line.subOrderId === subOrder.id)}
                currency={order.currency}
                review={reviewState(subOrder, reviewedSubOrderIds)}
                heading={
                  subOrders.length > 1
                    ? `Package ${index + 1} of ${subOrders.length}`
                    : 'Your package'
                }
              />
            ))}
          </ul>
        </div>
        <OrderSummary order={order} subOrders={subOrders} lines={lines} />
      </div>
    </main>
  )
}
