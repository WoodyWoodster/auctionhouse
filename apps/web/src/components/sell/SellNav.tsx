import { Link } from '@tanstack/react-router'
import { PackageIcon, TagIcon, TruckIcon } from 'lucide-react'
import { ROUTES } from '#/lib/site'
import { SELL_SHIPPING_ROUTE } from './sell-routes'

const ITEMS = [
  { to: ROUTES.sell, label: 'Listings', icon: TagIcon, exact: true },
  { to: ROUTES.sellOrders, label: 'Sales', icon: PackageIcon, exact: false },
  { to: SELL_SHIPPING_ROUTE, label: 'Shipping', icon: TruckIcon, exact: false },
] as const

const LINK_CLASS =
  '-mb-px inline-flex h-11 shrink-0 items-center gap-3 border-b-2 border-transparent text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:border-foreground data-[status=active]:font-semibold data-[status=active]:text-foreground lg:mb-0 lg:h-10 lg:border-b-0 lg:border-l-2 lg:pl-3'

export function SellNav() {
  return (
    <nav
      aria-label="Selling"
      className="-mx-4 flex gap-6 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-24 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-b-0"
    >
      {ITEMS.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: item.exact }}
          className={LINK_CLASS}
        >
          <item.icon
            aria-hidden="true"
            strokeWidth={1.75}
            className="hidden size-5 lg:block"
          />
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
