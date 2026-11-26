import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import {
  CONTENT_AREA_NAME,
  CONTENT_PAGE,
  CONTENT_PAGES,
} from '#/components/content/content-pages'
import { Button } from '#/components/ui/button'
import { CONTAINER_CLASS } from '#/lib/layout'
import { ROUTES, SITE } from '#/lib/site'
import { THEME, THEME_ATTRIBUTE } from '#/lib/theme'
import { useShell } from '#/lib/use-shell'
import { cn } from '#/lib/utils'
import { LogoLink } from './Logo'
import { sellLinkLabel } from './sell-link'
import { SHELL_LAYOUT, useShellLayout } from './shell-layout'

const LINK_CLASS =
  'inline-flex min-h-11 min-w-11 items-center rounded-sm type-ui text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline sm:min-h-8 sm:min-w-0'

const HEADING_CLASS = 'mb-2 type-ui font-semibold text-foreground'

const DARK_SURFACE = { [THEME_ATTRIBUTE]: THEME.dark }

const MINIMAL_FOOTER_PAGES = [
  CONTENT_PAGE.help,
  CONTENT_PAGE.terms,
  CONTENT_PAGE.privacy,
] as const

function LegalLine() {
  return (
    <p>
      © {new Date().getFullYear()} {SITE.name}
    </p>
  )
}

interface FooterGroupProps {
  title: string
  className?: string
  listClassName?: string
  children: ReactNode
}

function FooterGroup({
  title,
  className,
  listClassName,
  children,
}: FooterGroupProps) {
  return (
    <div className={className}>
      <h2 className={HEADING_CLASS}>{title}</h2>
      <ul className={listClassName}>{children}</ul>
    </div>
  )
}

function FooterItem({ children }: { children: ReactNode }) {
  return <li className="break-inside-avoid">{children}</li>
}

function MinimalFooter() {
  return (
    <footer className="border-t bg-background">
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-wrap items-center justify-between gap-x-6 py-3 type-small text-muted-foreground',
        )}
      >
        <LegalLine />
        <ul className="flex flex-wrap gap-x-5">
          {MINIMAL_FOOTER_PAGES.map((page) => (
            <li key={page.path}>
              <Link
                to={page.path}
                className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                {page.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}

export function SiteFooter() {
  const { verticals, user, isSeller } = useShell()
  const layout = useShellLayout()

  if (layout === SHELL_LAYOUT.minimal) {
    return <MinimalFooter />
  }

  return (
    <footer
      {...DARK_SURFACE}
      className="mt-16 border-t bg-background text-muted-foreground"
    >
      <div className={cn(CONTAINER_CLASS, 'pt-10 pb-8 lg:pt-14')}>
        <nav
          aria-label="Footer"
          className="grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_minmax(0,3fr)_minmax(0,3fr)]"
        >
          <div className="md:col-span-2 lg:col-span-3 xl:col-span-1">
            <LogoLink />
            <p className="mt-3 max-w-xs type-ui">{SITE.tagline}</p>
            <Button asChild variant="outline" className="mt-5">
              <Link to={ROUTES.sell}>{sellLinkLabel(isSeller)}</Link>
            </Button>
          </div>
          <FooterGroup
            title="Departments"
            className="md:col-span-2 lg:col-span-1"
            listClassName="columns-2 gap-x-8 md:columns-3 lg:columns-2"
          >
            {verticals.map((vertical) => (
              <FooterItem key={vertical.id}>
                <Link
                  to={ROUTES.category}
                  params={{ _splat: vertical.id }}
                  className={LINK_CLASS}
                >
                  {vertical.name}
                </Link>
              </FooterItem>
            ))}
            <FooterItem>
              <Link to={ROUTES.search} className={LINK_CLASS}>
                All listings
              </Link>
            </FooterItem>
          </FooterGroup>
          <FooterGroup
            title={CONTENT_AREA_NAME}
            listClassName="columns-2 gap-x-8 md:columns-1"
          >
            {CONTENT_PAGES.map((page) => (
              <FooterItem key={page.path}>
                <Link to={page.path} className={LINK_CLASS}>
                  {page.title}
                </Link>
              </FooterItem>
            ))}
          </FooterGroup>
          <FooterGroup
            title="Your account"
            listClassName="columns-2 gap-x-8 md:columns-1"
          >
            {user === null ? (
              <FooterItem>
                <Link to={ROUTES.signIn} className={LINK_CLASS}>
                  Sign in
                </Link>
              </FooterItem>
            ) : null}
            <FooterItem>
              <Link to={ROUTES.cart} className={LINK_CLASS}>
                Cart
              </Link>
            </FooterItem>
            <FooterItem>
              <Link to={ROUTES.orders} className={LINK_CLASS}>
                Orders
              </Link>
            </FooterItem>
            <FooterItem>
              <Link to={ROUTES.messages} className={LINK_CLASS}>
                Messages
              </Link>
            </FooterItem>
          </FooterGroup>
        </nav>
        <div className="mt-10 border-t pt-6 type-small">
          <LegalLine />
        </div>
      </div>
    </footer>
  )
}
