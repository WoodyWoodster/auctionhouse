import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import type { NavVertical } from '@auctionhouse/api-client'
import { SECTION_TITLE_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'

interface BrowseDepartmentsProps {
  departments: readonly NavVertical[]
}

export function BrowseDepartments({ departments }: BrowseDepartmentsProps) {
  const headingId = useId()

  if (departments.length === 0) {
    return null
  }

  return (
    <nav aria-labelledby={headingId}>
      <h2 id={headingId} className={SECTION_TITLE_CLASS}>
        Browse departments
      </h2>
      <ul className="mt-2 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-5">
        {departments.map((department) => (
          <li key={department.id}>
            <Link
              to={ROUTES.category}
              params={{ _splat: department.id }}
              className="inline-flex min-h-10 items-center rounded-sm type-ui underline-offset-4 hover:underline lg:min-h-9"
            >
              {department.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
