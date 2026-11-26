import { Link } from '@tanstack/react-router'
import { ShoppingCartIcon } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'
import { CountBadge } from './CountBadge'
import { ICON_STROKE } from './menu-styles'

function itemCountLabel(itemCount: number): string {
  return itemCount === 1 ? '1 item' : `${itemCount} items`
}

export function CartLink({ itemCount }: { itemCount: number | null }) {
  return (
    <Button asChild variant="ghost" size="icon" className="relative">
      <Link to={ROUTES.cart}>
        <ShoppingCartIcon aria-hidden="true" strokeWidth={ICON_STROKE} />
        <span className="sr-only">Cart</span>
        {itemCount === null ? null : (
          <>
            {itemCount === 0 ? null : (
              <CountBadge
                count={itemCount}
                className="absolute top-0 right-0 ring-2 ring-background"
              />
            )}
            <span className="sr-only">, {itemCountLabel(itemCount)}</span>
          </>
        )}
      </Link>
    </Button>
  )
}
