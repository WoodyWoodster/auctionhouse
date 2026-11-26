import { Link } from '@tanstack/react-router'
import type { NavVertical } from '@auctionhouse/api-client'
import { DepartmentIcon } from '#/components/common/DepartmentIcon'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function VerticalChips({
  verticals,
}: {
  verticals: readonly NavVertical[]
}) {
  return (
    <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-x-5 sm:gap-y-3 sm:overflow-visible sm:p-0 lg:grid-cols-4 xl:grid-cols-5">
      {verticals.map((vertical) => (
        <li key={vertical.id} className="shrink-0">
          <Button
            asChild
            variant="outline"
            className="sm:w-full sm:justify-start"
          >
            <Link to={ROUTES.category} params={{ _splat: vertical.id }}>
              <DepartmentIcon
                verticalId={vertical.id}
                className="size-5 text-muted-foreground"
              />
              {vertical.name}
            </Link>
          </Button>
        </li>
      ))}
    </ul>
  )
}
