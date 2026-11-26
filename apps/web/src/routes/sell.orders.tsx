import { SubOrderStatus } from '@auctionhouse/domain'
import { Link, createFileRoute } from '@tanstack/react-router'
import { PackageIcon, StoreIcon } from 'lucide-react'
import { SellNav } from '#/components/sell/SellNav'
import { SaleCard } from '#/components/sell/SaleCard'
import { EmptyState } from '#/components/site/EmptyState'
import { Button } from '#/components/ui/button'
import { requireSignedIn } from '#/lib/auth/redirect'
import { PAGE_TITLE_CLASS, SECTION_TITLE_CLASS } from '#/lib/layout'
import { PAYOUT_TIMING_SHORT } from '#/lib/marketplace/seller-setup'
import { getSellerSales } from '#/lib/marketplace/sellers.functions'
import type { Sale } from '@auctionhouse/api-client'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sell/orders')({
  head: () => ({ meta: [{ title: pageTitle('Sales') }] }),
  loader: async ({ location }) =>
    requireSignedIn(await getSellerSales(), location.href),
  component: SalesPage,
})

function awaitsShipping(sale: Sale): boolean {
  return sale.subOrder.status === SubOrderStatus.Paid
}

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
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <h2 id={headingId} className={SECTION_TITLE_CLASS}>
        {heading}{' '}
        <span className="font-sans text-base font-normal tracking-normal text-muted-foreground tabular-nums">
          ({sales.length})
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
  const { isSeller, sales } = Route.useLoaderData()
  const toShip = sales.filter(awaitsShipping)
  const rest = sales.filter((sale) => !awaitsShipping(sale))

  return (
    <>
      <SellNav />
      <header>
        <h1 className={PAGE_TITLE_CLASS}>Sales</h1>
        {sales.length === 0 ? null : (
          <p className="mt-1 text-muted-foreground">
            {toShipSummary(toShip.length)}
          </p>
        )}
      </header>
      {sales.length === 0 && isSeller ? (
        <EmptyState
          icon={PackageIcon}
          title="No sales yet"
          actions={
            <Button asChild size="lg" className="h-11 px-5">
              <Link to={ROUTES.sell}>Go to your listings</Link>
            </Button>
          }
        >
          A sale appears here as soon as a buyer has paid, with the address to
          ship to. {PAYOUT_TIMING_SHORT}
        </EmptyState>
      ) : null}
      {sales.length === 0 && !isSeller ? (
        <EmptyState
          icon={StoreIcon}
          tone="tag"
          title="You are not selling yet"
          actions={
            <Button asChild size="lg" className="h-11 px-5">
              <Link to={ROUTES.sell}>Start selling</Link>
            </Button>
          }
        >
          You do not have a seller profile yet, so there are no sales. Creating
          one takes two answers.
        </EmptyState>
      ) : null}
      <SaleGroup headingId="sales-to-ship" heading="To ship" sales={toShip} />
      <SaleGroup
        headingId="sales-other"
        heading={toShip.length === 0 ? 'All sales' : 'Shipped and finished'}
        sales={rest}
      />
    </>
  )
}
