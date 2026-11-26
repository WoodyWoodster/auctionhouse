import { Link } from '@tanstack/react-router'
import { EmptyState } from '#/components/site/EmptyState'
import { Button } from '#/components/ui/button'
import type { Order } from '@auctionhouse/api-client'
import {
  NARROW_CONTAINER_CLASS,
  PAGE_TITLE_CLASS,
  PANEL_CLASS,
} from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { ORDER_ROW_GRID_CLASS, OrderRow } from './OrderRow'

export function OrdersView({ orders }: { orders: readonly Order[] }) {
  return (
    <main className={cn(NARROW_CONTAINER_CLASS, 'flex-1 py-6 sm:py-10')}>
      <h1 className={PAGE_TITLE_CLASS}>Orders</h1>
      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          className="mt-6"
          actions={
            <Button asChild>
              <Link to={ROUTES.home}>Start shopping</Link>
            </Button>
          }
        >
          When you buy something, you can follow each package here, from
          payment to delivery.
        </EmptyState>
      ) : (
        <div className={cn(PANEL_CLASS, 'mt-6 overflow-hidden')}>
          <div
            aria-hidden="true"
            className={cn(
              ORDER_ROW_GRID_CLASS,
              'border-b bg-surface py-2.5 type-caption text-muted-foreground max-sm:hidden',
            )}
          >
            <span>Order placed</span>
            <span className="text-right">Total</span>
            <span>Status</span>
          </div>
          <ul className="divide-y">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        </div>
      )}
    </main>
  )
}
