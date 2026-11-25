import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

function itemCountLabel(itemCount: number): string {
  return itemCount === 1 ? '1 item' : `${itemCount} items`
}

export function CartLink({ itemCount }: { itemCount: number | null }) {
  return (
    <Button asChild variant="ghost" size="lg">
      <Link to={ROUTES.cart}>
        Cart
        {itemCount === null ? null : (
          <>
            <span aria-hidden="true" className="tabular-nums">
              ({itemCount})
            </span>
            <span className="sr-only">, {itemCountLabel(itemCount)}</span>
          </>
        )}
      </Link>
    </Button>
  )
}
