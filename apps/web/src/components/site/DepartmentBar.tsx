import { Link } from '@tanstack/react-router'
import type { NavVertical } from '@auctionhouse/api-client'
import { useEffect, useRef } from 'react'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { DepartmentsMenu } from './DepartmentsMenu'
import { NAV_LINK_CLASS } from './nav-link'

function useInertWhenWrapped() {
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list === null) {
      return
    }
    function update(container: HTMLUListElement) {
      const items = Array.from(container.children).filter(
        (child) => child instanceof HTMLElement,
      )
      const firstRowTop = items[0]?.offsetTop ?? 0
      for (const item of items) {
        item.inert = item.offsetTop > firstRowTop
      }
    }
    update(list)
    const observer = new ResizeObserver(() => update(list))
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  return listRef
}

export function DepartmentBar({
  verticals,
}: {
  verticals: readonly NavVertical[]
}) {
  const listRef = useInertWhenWrapped()

  if (verticals.length === 0) {
    return null
  }

  return (
    <nav
      aria-label="Departments"
      className="hidden border-b bg-background md:block"
    >
      <div className={cn(CONTAINER_CLASS, 'flex items-center gap-4')}>
        <ul
          ref={listRef}
          className="flex h-10 min-w-0 flex-1 flex-wrap gap-x-6 overflow-clip lg:gap-x-7"
        >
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
        <DepartmentsMenu
          verticals={verticals}
          label="All departments"
          align="end"
          size="small"
          className="-mr-3 lg:hidden"
        />
      </div>
    </nav>
  )
}
