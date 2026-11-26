import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import type { ROUTES } from '#/lib/site'
import type { ContentRoute } from './content-pages'

type SiteRoute = (typeof ROUTES)[
  | 'home'
  | 'search'
  | 'cart'
  | 'orders'
  | 'messages'
  | 'sell'
  | 'signUp']

interface ContentLinkProps {
  to: ContentRoute | SiteRoute
  hash?: string
  children: ReactNode
}

export function ContentLink({ to, hash, children }: ContentLinkProps) {
  return (
    <Link to={to} hash={hash} className={TEXT_LINK_CLASS}>
      {children}
    </Link>
  )
}
