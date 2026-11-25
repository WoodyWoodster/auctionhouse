import { OrderStatus } from '@auctionhouse/domain'
import { Link } from '@tanstack/react-router'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { formatDate } from '@auctionhouse/api-client'
import { ORDER_STATUS_LABEL } from '@auctionhouse/api-client'
import type { Order } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

export function OrderRow({ order }: { order: Order }) {
  return (
    <li>
      <Link
        to={ROUTES.order}
        params={{ id: order.id }}
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border bg-card p-5 outline-none hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span>
          <span className="block font-display text-lg font-bold">
            Order from {formatDate(order.createdAt)}
          </span>
          <span className="block text-sm text-muted-foreground tabular-nums">
            {formatMoney(order.totalMinorUnits, order.currency)}
          </span>
        </span>
        <StatusBadge
          label={ORDER_STATUS_LABEL[order.status]}
          needsAction={order.status === OrderStatus.Pending}
        />
      </Link>
    </li>
  )
}
