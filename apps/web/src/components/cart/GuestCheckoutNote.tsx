import { Link } from '@tanstack/react-router'
import { signInSearch } from '#/lib/auth/redirect'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'

export function GuestCheckoutNote() {
  const search = signInSearch(ROUTES.cart)

  return (
    <p className="type-small text-balance text-muted-foreground md:text-center">
      <Link to={ROUTES.signIn} search={search} className={TEXT_LINK_CLASS}>
        Sign in
      </Link>{' '}
      or{' '}
      <Link to={ROUTES.signUp} search={search} className={TEXT_LINK_CLASS}>
        create an account
      </Link>{' '}
      to pay. Your cart comes with you.
    </p>
  )
}
