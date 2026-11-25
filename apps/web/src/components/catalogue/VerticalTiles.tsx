import { Link } from '@tanstack/react-router'
import type { Vertical } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

export function VerticalTiles({ verticals }: { verticals: readonly Vertical[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {verticals.map((vertical) => (
        <li key={vertical.id}>
          <Link
            to={ROUTES.category}
            params={{ _splat: vertical.id }}
            className="flex h-full flex-col gap-2 rounded-lg border bg-card p-6 outline-none hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <h3 className="font-display text-2xl leading-tight font-bold">
              {vertical.name}
            </h3>
            <p className="text-muted-foreground">{vertical.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  )
}
