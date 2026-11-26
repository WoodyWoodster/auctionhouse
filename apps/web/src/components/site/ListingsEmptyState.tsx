import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'
import { EmptyState } from './EmptyState'

export function ListingsEmptyState() {
  return (
    <EmptyState
      title="No listings here yet"
      actions={
        <Button asChild>
          <Link to={ROUTES.sell}>List an item</Link>
        </Button>
      }
    >
      List an item and it will be the first thing buyers see.
    </EmptyState>
  )
}
