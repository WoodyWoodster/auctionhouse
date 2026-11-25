import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function ListingsEmptyState() {
  return (
    <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:gap-12">
      <div
        aria-hidden="true"
        className="lot-tag relative ml-1 flex h-28 w-64 shrink-0 -rotate-3 items-center bg-tag pr-6 pl-14 text-tag-foreground"
      >
        <span className="absolute top-1/2 left-6 size-3 -translate-y-1/2 rounded-full bg-background" />
        <span className="font-display text-xl leading-tight font-bold">
          Nothing listed yet
        </span>
      </div>
      <div className="max-w-md">
        <p className="text-lg">
          No one has an item for sale right now, so there is nothing to browse
          or buy today.
        </p>
        <Button asChild size="lg" className="mt-5 h-11 px-4">
          <Link to={ROUTES.sell}>List an item</Link>
        </Button>
      </div>
    </div>
  )
}
