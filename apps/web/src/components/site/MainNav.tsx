import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function MainNav({ isSignedIn }: { isSignedIn: boolean }) {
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
    </nav>
  )
}
