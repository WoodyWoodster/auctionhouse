import { Link } from '@tanstack/react-router'
import { ShoppingBagIcon } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

function itemCountLabel(itemCount: number): string {
  return itemCount === 1 ? '1 item' : `${itemCount} items`
}

export function CartLink({ itemCount }: { itemCount: number | null }) {
  return (
    <Button asChild variant="outline" size="lg" className="h-11 gap-2 px-3.5">
      <Link to={ROUTES.cart}>
        <ShoppingBagIcon aria-hidden="true" className="size-[1.125rem]" />
        Cart
        {itemCount === null ? null : (
          <>
            {itemCount === 0 ? null : (
              <span
                aria-hidden="true"
                className="-mr-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground"
              >
                {itemCount}
              </span>
            )}
            <span className="sr-only">, {itemCountLabel(itemCount)}</span>
          </>
        )}
      </Link>
    </Button>
  )
}
