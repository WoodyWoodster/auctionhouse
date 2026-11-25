import { Link } from '@tanstack/react-router'
import { StoreIcon } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function ListingsEmptyState() {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border-strong p-6 sm:p-10">
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-tag-soft text-tag-foreground dark:text-tag"
      >
        <StoreIcon className="size-6" />
      </span>
      <div className="max-w-md">
        <p className="font-display text-xl font-bold tracking-tight">
          Nothing listed yet
        </p>
        <p className="mt-1 text-muted-foreground">
          No one has an item for sale right now. Be the first seller buyers
          see when they arrive.
        </p>
      </div>
      <Button asChild size="lg" className="h-11 px-5">
        <Link to={ROUTES.sell}>List an item</Link>
      </Button>
    </div>
  )
}
