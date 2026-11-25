import { OrderStatus } from '@auctionhouse/domain'
import { Link } from '@tanstack/react-router'
import { ChevronRightIcon, PackageIcon } from 'lucide-react'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import { formatDate } from '@auctionhouse/api-client'
import { ORDER_STATUS_LABEL } from '@auctionhouse/api-client'
import type { Order } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { QUIET_CARD_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

export function OrderRow({ order }: { order: Order }) {
  return (
    <li>
      <Link
        to={ROUTES.order}
        params={{ id: order.id }}
        className={cn(
          QUIET_CARD_CLASS,
          'group flex items-center gap-4 p-4 outline-none transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-card focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5',
        )}
      >
        <span
          aria-hidden="true"
          className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground sm:flex"
        >
          <PackageIcon className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span>
            <span className="block font-display text-lg leading-snug font-bold">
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
        </span>
        <ChevronRightIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </li>
  )
}
