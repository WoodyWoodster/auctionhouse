import { formatMoney } from '@auctionhouse/api-client'
import { Currency } from '@auctionhouse/domain'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import type { SellerSummary } from './sale-summary'

interface StatProps {
  label: string
  value: string
  note: ReactNode
}

function Stat({ label, value, note }: StatProps) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-3 sm:px-5 sm:py-4">
      <div className="flex items-baseline justify-between gap-4 sm:flex-col-reverse sm:items-start sm:gap-1">
        <dt className="type-ui text-muted-foreground">{label}</dt>
        <dd className="type-title-lg tabular-nums">{value}</dd>
      </div>
      <p className="type-small text-muted-foreground">{note}</p>
    </div>
  )
}

function draftNote(drafts: number): string {
  if (drafts === 0) {
    return 'No drafts waiting'
  }
  return drafts === 1 ? '1 draft not published' : `${drafts} drafts not published`
}

export function SellerStats({ summary }: { summary: SellerSummary }) {
  return (
    <dl
      aria-label="Your selling at a glance"
      className="grid divide-y rounded-lg border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <Stat
        label="Listings on sale"
        value={String(summary.onSale)}
        note={draftNote(summary.drafts)}
      />
      <Stat
        label="Sales to ship"
        value={String(summary.toShip)}
        note={
          <Link
            to={ROUTES.sellOrders}
            className={cn(TEXT_LINK_CLASS, 'font-normal text-muted-foreground')}
          >
            View sales
          </Link>
        }
      />
      <Stat
        label="Awaiting payout"
        value={formatMoney(summary.awaitingPayoutMinorUnits, Currency.USD)}
        note="From sales not yet paid out"
      />
    </dl>
  )
}
