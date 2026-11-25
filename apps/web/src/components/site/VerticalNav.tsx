import { Link } from '@tanstack/react-router'
import type { NavVertical } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { NAV_LINK_CLASS } from './nav-link'

export function VerticalNav({ verticals }: { verticals: readonly NavVertical[] }) {
  if (verticals.length === 0) {
    return null
  }

  return (
    <nav aria-label="Browse">
      <ul className="flex gap-x-5 sm:gap-x-7">
        {verticals.map((vertical) => (
          <li key={vertical.id}>
            <Link
              to={ROUTES.category}
              params={{ _splat: vertical.id }}
              activeOptions={{ exact: false, includeSearch: false }}
              className={NAV_LINK_CLASS}
            >
              {vertical.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
