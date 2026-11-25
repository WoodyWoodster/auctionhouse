import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function GuestActions() {
  return (
    <>
      <Button asChild variant="ghost" size="lg">
        <Link to={ROUTES.signIn}>Sign in</Link>
      </Button>
      <Button asChild size="lg">
        <Link to={ROUTES.signUp}>Create account</Link>
      </Button>
    </>
  )
}
