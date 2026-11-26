import { Link } from '@tanstack/react-router'
import { UserIcon } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'
import { ICON_STROKE } from './menu-styles'

export function GuestActions() {
  return (
    <>
      <Button asChild variant="ghost" size="icon" className="md:hidden">
        <Link to={ROUTES.signIn}>
          <UserIcon aria-hidden="true" strokeWidth={ICON_STROKE} />
          <span className="sr-only">Sign in</span>
        </Link>
      </Button>
      <Button asChild variant="ghost" className="hidden md:inline-flex">
        <Link to={ROUTES.signIn}>Sign in</Link>
      </Button>
    </>
  )
}
