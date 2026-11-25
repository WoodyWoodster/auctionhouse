import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function CartEmptyState() {
  return (
    <>
      <p className="mt-4 max-w-md text-lg">
        Your cart is empty. Add items from any seller and pay for them all at
        once.
      </p>
      <Button asChild size="lg" className="mt-5 h-11 px-4">
        <Link to={ROUTES.home}>Browse listings</Link>
      </Button>
    </>
  )
}
