import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'
import { CartLink } from './CartLink'

interface MainNavProps {
  isSignedIn: boolean
  cartItemCount: number | null
}

export function MainNav({ isSignedIn, cartItemCount }: MainNavProps) {
  return (
    <nav aria-label="Main" className="flex items-center">
      <Button asChild variant="ghost" size="lg">
        <Link to={ROUTES.sell}>Sell</Link>
      </Button>
      {isSignedIn ? (
        <Button asChild variant="ghost" size="lg">
          <Link to={ROUTES.orders}>Orders</Link>
        </Button>
      ) : null}
      <CartLink itemCount={cartItemCount} />
    </nav>
  )
}
