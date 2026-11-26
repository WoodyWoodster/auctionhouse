import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { signInSearch } from '#/lib/auth/redirect'
import { ROUTES } from '#/lib/site'
import { LANDING_ANCHOR } from './landing-anchors'

interface StartSellingActionProps {
  signedIn: boolean
  id?: string
  className?: string
}

export function StartSellingAction({
  signedIn,
  id,
  className,
}: StartSellingActionProps) {
  return (
    <Button asChild variant="brand" size="lg" className={className}>
      {signedIn ? (
        <a id={id} href={`#${LANDING_ANCHOR.createShop}`}>
          Create shop
        </a>
      ) : (
        <Link id={id} to={ROUTES.signUp} search={signInSearch(ROUTES.sell)}>
          Start selling
        </Link>
      )}
    </Button>
  )
}
