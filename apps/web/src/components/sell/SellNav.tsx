import { Link } from '@tanstack/react-router'
import { ROUTES } from '#/lib/site'

const LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[status=active]:bg-card data-[status=active]:text-foreground data-[status=active]:shadow-control'

export function SellNav() {
  return (
    <nav
      aria-label="Selling"
      className="flex w-fit gap-1 rounded-full border bg-muted p-1"
    >
      <Link
        to={ROUTES.sell}
        activeOptions={{ exact: true }}
        className={LINK_CLASS}
      >
        Listings
      </Link>
      <Link to={ROUTES.sellOrders} className={LINK_CLASS}>
        Sales
      </Link>
    </nav>
  )
}
