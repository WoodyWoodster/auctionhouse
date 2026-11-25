import { Link } from '@tanstack/react-router'
import { ROUTES } from '#/lib/site'

const LINK_CLASS =
  'rounded-sm py-2 text-muted-foreground underline-offset-8 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[status=active]:font-bold data-[status=active]:text-foreground data-[status=active]:underline'

export function SellNav() {
  return (
    <nav aria-label="Selling" className="flex gap-6 border-b pb-2">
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
