import { Link } from '@tanstack/react-router'
import type { Account, NavVertical } from '@auctionhouse/api-client'
import { unreadLabel } from '@auctionhouse/api-client'
import { MenuIcon, XIcon } from 'lucide-react'
import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { CONTENT_PAGE } from '#/components/content/content-pages'
import { Button } from '#/components/ui/button'
import type { SessionUser } from '#/lib/auth/session'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { CountBadge } from './CountBadge'
import { Logo } from './Logo'
import { ICON_STROKE } from './menu-styles'
import { sellLinkLabel } from './sell-link'
import { useSignOut } from './use-sign-out'

const SHEET_LINK_CLASS =
  'flex min-h-11 items-center gap-3 rounded-md px-3 type-body text-foreground -outline-offset-2! transition-colors hover:bg-accent data-[status=active]:font-medium'

const SHEET_HEADING_CLASS = 'px-3 pt-2 pb-1 type-caption text-subtle'

function SheetSection({ children }: { children: ReactNode }) {
  return <div className="border-b px-3 py-3">{children}</div>
}

function SignedInFooter({ user }: { user: SessionUser }) {
  const { isSigningOut, signOut } = useSignOut()

  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate type-ui font-medium">{user.name}</p>
        <p className="truncate type-small text-muted-foreground">
          {user.email}
        </p>
      </div>
      <Button
        variant="outline"
        onClick={signOut}
        disabled={isSigningOut}
        aria-busy={isSigningOut}
      >
        {isSigningOut ? 'Signing out…' : 'Sign out'}
      </Button>
    </div>
  )
}

function GuestFooter() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Dialog.Close asChild>
        <Button asChild>
          <Link to={ROUTES.signIn}>Sign in</Link>
        </Button>
      </Dialog.Close>
      <Dialog.Close asChild>
        <Button asChild variant="outline">
          <Link to={ROUTES.signUp}>Sign up</Link>
        </Button>
      </Dialog.Close>
    </div>
  )
}

interface MobileMenuProps {
  user: SessionUser | null
  account: Account | null
  isSeller: boolean
  verticals: readonly NavVertical[]
  className?: string
}

export function MobileMenu({
  user,
  account,
  isSeller,
  verticals,
  className,
}: MobileMenuProps) {
  const unreadCount = account?.unreadConversations ?? 0

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" className={className}>
          <MenuIcon aria-hidden="true" strokeWidth={ICON_STROKE} />
          <span className="sr-only">Menu</span>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[rgb(var(--shadow-color)/0.48)] transition-opacity duration-200 starting:opacity-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-[min(21rem,calc(100vw-3rem))] flex-col rounded-r-xl bg-raised text-foreground shadow-dialog transition-transform duration-200 ease-out starting:-translate-x-full"
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b pr-2 pl-6">
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <Logo className="h-8" />
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon">
                <XIcon aria-hidden="true" strokeWidth={ICON_STROKE} />
                <span className="sr-only">Close menu</span>
              </Button>
            </Dialog.Close>
          </div>
          <nav
            aria-label="Site"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
          >
            <SheetSection>
              <Dialog.Close asChild>
                <Link to={ROUTES.sell} className={SHEET_LINK_CLASS}>
                  {sellLinkLabel(isSeller)}
                </Link>
              </Dialog.Close>
              {user === null ? null : (
                <>
                  <Dialog.Close asChild>
                    <Link to={ROUTES.orders} className={SHEET_LINK_CLASS}>
                      Orders
                    </Link>
                  </Dialog.Close>
                  <Dialog.Close asChild>
                    <Link to={ROUTES.messages} className={SHEET_LINK_CLASS}>
                      Messages
                      {unreadCount === 0 ? null : (
                        <>
                          <CountBadge count={unreadCount} className="ml-auto" />
                          <span className="sr-only">
                            , {unreadLabel(unreadCount)}
                          </span>
                        </>
                      )}
                    </Link>
                  </Dialog.Close>
                </>
              )}
              {account?.admin === true ? (
                <Dialog.Close asChild>
                  <Link to={ROUTES.admin} className={SHEET_LINK_CLASS}>
                    Admin
                  </Link>
                </Dialog.Close>
              ) : null}
              <Dialog.Close asChild>
                <Link to={ROUTES.help} className={SHEET_LINK_CLASS}>
                  {CONTENT_PAGE.help.title}
                </Link>
              </Dialog.Close>
            </SheetSection>
            <div className="px-3 py-3">
              <h2 className={SHEET_HEADING_CLASS}>Departments</h2>
              <ul>
                {verticals.map((vertical) => (
                  <li key={vertical.id}>
                    <Dialog.Close asChild>
                      <Link
                        to={ROUTES.category}
                        params={{ _splat: vertical.id }}
                        activeOptions={{ exact: false, includeSearch: false }}
                        className={SHEET_LINK_CLASS}
                      >
                        {vertical.name}
                      </Link>
                    </Dialog.Close>
                  </li>
                ))}
                <li>
                  <Dialog.Close asChild>
                    <Link
                      to={ROUTES.search}
                      className={cn(SHEET_LINK_CLASS, 'font-medium')}
                    >
                      All listings
                    </Link>
                  </Dialog.Close>
                </li>
              </ul>
            </div>
          </nav>
          <div className="shrink-0 border-t px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {user === null ? <GuestFooter /> : <SignedInFooter user={user} />}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
