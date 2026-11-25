import { Link } from '@tanstack/react-router'
import type { ROUTES } from '#/lib/site'

interface AuthSwitchLinkProps {
  to: typeof ROUTES.signIn | typeof ROUTES.signUp
  children: string
}

export function AuthSwitchLink({ to, children }: AuthSwitchLinkProps) {
  return (
    <Link
      to={to}
      className="rounded-sm font-medium text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {children}
    </Link>
  )
}
