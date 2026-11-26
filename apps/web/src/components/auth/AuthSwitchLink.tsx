import { Link } from '@tanstack/react-router'
import { signInSearch } from '#/lib/auth/redirect'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import type { ROUTES } from '#/lib/site'

interface AuthSwitchLinkProps {
  to: typeof ROUTES.signIn | typeof ROUTES.signUp
  returnTo: string | undefined
  children: string
}

export function AuthSwitchLink({ to, returnTo, children }: AuthSwitchLinkProps) {
  return (
    <Link
      to={to}
      search={signInSearch(returnTo)}
      className={TEXT_LINK_CLASS}
    >
      {children}
    </Link>
  )
}
