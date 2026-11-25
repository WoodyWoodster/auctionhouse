import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function GuestActions() {
  return (
    <>
      <Button asChild variant="ghost" size="lg" className="h-11 px-3">
        <Link to={ROUTES.signIn}>Sign in</Link>
      </Button>
      <Button
        asChild
        variant="ghost"
        size="lg"
        className="hidden h-11 px-3 sm:inline-flex"
      >
        <Link to={ROUTES.signUp}>Create account</Link>
      </Button>
    </>
  )
}
