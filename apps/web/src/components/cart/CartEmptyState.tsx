import { Link } from '@tanstack/react-router'
import { EmptyState } from '#/components/site/EmptyState'
import { Button } from '#/components/ui/button'
import { signInSearch } from '#/lib/auth/redirect'
import { ROUTES } from '#/lib/site'

export function CartEmptyState({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <EmptyState
      title="Your cart is empty"
      className="mt-6 max-w-2xl"
      actions={
        <>
          <Button asChild>
            <Link to={ROUTES.home}>Start shopping</Link>
          </Button>
          <Button asChild variant="outline">
            {isSignedIn ? (
              <Link to={ROUTES.orders}>View orders</Link>
            ) : (
              <Link to={ROUTES.signIn} search={signInSearch(ROUTES.cart)}>
                Sign in
              </Link>
            )}
          </Button>
        </>
      }
    >
      {isSignedIn
        ? 'Items from any seller go here, and you pay for them together.'
        : 'Items from any seller go here, and you pay for them together. Saved a cart before? Sign in to pick it up.'}
    </EmptyState>
  )
}
