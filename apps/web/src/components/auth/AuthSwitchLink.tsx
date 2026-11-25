import { Link } from '@tanstack/react-router'
import { signInSearch } from '#/lib/auth/redirect'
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
      className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {children}
    </Link>
  )
}
