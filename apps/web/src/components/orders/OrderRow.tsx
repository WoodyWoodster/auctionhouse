import { Link } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { StatusBadge } from '#/components/marketplace/StatusBadge'
import {
  ORDER_STATUS_LABEL,
  formatDate,
  formatMoney,
} from '@auctionhouse/api-client'
import type { Order } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { ORDER_STATUS_TONE } from './status-tone'

export const ORDER_ROW_GRID_CLASS =
  'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 sm:grid-cols-[minmax(0,1fr)_6rem_11rem_7rem] sm:gap-x-6 sm:px-6'

export function OrderRow({ order }: { order: Order }) {
  return (
    <li>
      <Link
        to={ROUTES.order}
        params={{ id: order.id }}
        className={cn(
          ORDER_ROW_GRID_CLASS,
          'group gap-y-1 py-4 transition-colors hover:bg-surface',
        )}
      >
        <span className="type-title-sm tabular-nums">
          <span className="sm:hidden">Order from </span>
          {formatDate(order.createdAt)}
        </span>
        <span className="row-start-2 type-ui text-muted-foreground tabular-nums sm:row-start-auto sm:text-right sm:text-foreground">
          {formatMoney(order.totalMinorUnits, order.currency)}
        </span>
        <span className="row-start-3 flex sm:row-start-auto">
          <StatusBadge
            label={ORDER_STATUS_LABEL[order.status]}
            tone={ORDER_STATUS_TONE[order.status]}
          />
        </span>
        <span className="col-start-2 row-span-3 row-start-1 flex items-center justify-end gap-1 type-ui font-medium sm:col-start-auto sm:row-span-1 sm:row-start-auto">
          <span className="underline-offset-4 group-hover:underline max-sm:sr-only">
            View order
          </span>
          <ChevronRightIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
        </span>
      </Link>
    </li>
  )
}
