import { Link } from '@tanstack/react-router'
import type { NavVertical } from '@auctionhouse/api-client'
import { DEPARTMENTS_ANCHOR, ROUTES } from '#/lib/site'
import { NAV_LINK_CLASS } from './nav-link'

const DEPARTMENTS_IN_HEADER = 6

export function VerticalNav({ verticals }: { verticals: readonly NavVertical[] }) {
  if (verticals.length === 0) {
    return null
  }
  const shown = verticals.slice(0, DEPARTMENTS_IN_HEADER)

  return (
    <nav aria-label="Browse">
      <ul className="flex gap-x-5 sm:gap-x-7">
        {shown.map((vertical) => (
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
        {verticals.length > shown.length ? (
          <li>
            <Link
              to={ROUTES.home}
              hash={DEPARTMENTS_ANCHOR}
              activeOptions={{ exact: true, includeHash: true }}
              className={NAV_LINK_CLASS}
            >
              All departments
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}
