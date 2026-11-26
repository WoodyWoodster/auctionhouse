import type { Sale } from '@auctionhouse/api-client'
import { Link, createFileRoute } from '@tanstack/react-router'
import { PackageIcon, StoreIcon } from 'lucide-react'
import { SaleCard } from '#/components/sell/SaleCard'
import { awaitsShipping } from '#/components/sell/sale-summary'
import { SellerDebtNotice } from '#/components/sell/SellerDebtNotice'
import { SellerPageHeader } from '#/components/sell/SellerPageHeader'
import { SellerShell } from '#/components/sell/SellerShell'
import { EmptyState } from '#/components/site/EmptyState'
import { Button } from '#/components/ui/button'
import { requireSignedIn } from '#/lib/auth/redirect'
import { CONTAINER_CLASS, SECTION_TITLE_CLASS } from '#/lib/layout'
import { PAYOUT_TIMING_SHORT } from '#/lib/marketplace/seller-setup'
import { getSellerSales } from '#/lib/marketplace/sellers.functions'
import { ROUTES, pageTitle } from '#/lib/site'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/sell/orders')({
  head: () => ({ meta: [{ title: pageTitle('Sales') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getSellerSales(), location.href),
  component: SalesPage,
})

function toShipSummary(count: number): string {
  if (count === 0) {
    return 'Nothing is waiting to be shipped.'
  }
  return count === 1
    ? '1 sale is paid and waiting for you to ship it.'
    : `${count} sales are paid and waiting for you to ship them.`
}

interface SaleGroupProps {
  headingId: string
  heading: string
  sales: readonly Sale[]
}

function SaleGroup({ headingId, heading, sales }: SaleGroupProps) {
  if (sales.length === 0) {
    return null
  }
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className={SECTION_TITLE_CLASS}>
        {heading}{' '}
        <span className="type-ui font-normal text-muted-foreground tabular-nums">
          {sales.length}
        </span>
      </h2>
      <ul className="flex flex-col gap-4">
        {sales.map((sale) => (
          <SaleCard key={sale.subOrder.id} sale={sale} />
        ))}
      </ul>
    </section>
  )
}

function SalesPage() {
  const { isSeller, debts, sales } = Route.useLoaderData()

  if (!isSeller) {
    return (
      <div className={cn(CONTAINER_CLASS, 'py-8 sm:py-12')}>
        <EmptyState
          icon={StoreIcon}
          title="You are not selling yet"
          titleAs="h2"
          actions={
            <Button asChild>
              <Link to={ROUTES.sell}>See how selling works</Link>
            </Button>
          }
        >
          You do not have a shop yet, so there are no sales. Creating one takes
          two answers.
        </EmptyState>
      </div>
    )
  }

  const toShip = sales.filter(awaitsShipping)
  const rest = sales.filter((sale) => !awaitsShipping(sale))

  return (
    <SellerShell>
      <SellerPageHeader
        title="Sales"
        description={
          sales.length === 0 ? undefined : toShipSummary(toShip.length)
        }
      />
      <SellerDebtNotice debts={debts} />
      {sales.length === 0 ? (
        <EmptyState
          icon={PackageIcon}
          title="No sales yet"
          titleAs="h2"
          actions={
            <Button asChild>
              <Link to={ROUTES.sell}>Go to your listings</Link>
            </Button>
          }
        >
          A sale appears here as soon as a buyer has paid, with the address to
          ship to. {PAYOUT_TIMING_SHORT}
        </EmptyState>
      ) : null}
      <SaleGroup headingId="sales-to-ship" heading="To ship" sales={toShip} />
      <SaleGroup
        headingId="sales-other"
        heading={toShip.length === 0 ? 'All sales' : 'Shipped and finished'}
        sales={rest}
      />
    </SellerShell>
  )
}
