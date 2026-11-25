import { Link } from '@tanstack/react-router'
import { CONTAINER_CLASS } from '#/lib/layout'
import type { NavVertical } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

const LINK_CLASS =
  'inline-flex min-h-10 items-center rounded-sm px-1 font-medium underline-offset-8 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 data-[status=active]:underline'

export function VerticalNav({ verticals }: { verticals: readonly NavVertical[] }) {
  if (verticals.length === 0) {
    return null
  }

  return (
    <nav aria-label="Browse" className="border-t">
      <ul className={cn(CONTAINER_CLASS, 'flex flex-wrap gap-x-6 gap-y-0 py-1')}>
        {verticals.map((vertical) => (
          <li key={vertical.id}>
            <Link
              to={ROUTES.category}
              params={{ _splat: vertical.id }}
              activeOptions={{ exact: false, includeSearch: false }}
              className={LINK_CLASS}
            >
              {vertical.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
