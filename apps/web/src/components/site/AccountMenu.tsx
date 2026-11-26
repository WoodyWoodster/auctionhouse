import { Link } from '@tanstack/react-router'
import type { Account } from '@auctionhouse/api-client'
import { unreadLabel } from '@auctionhouse/api-client'
import {
  LogOutIcon,
  MessageSquareIcon,
  PackageIcon,
  ShieldIcon,
  StoreIcon,
} from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { Button } from '#/components/ui/button'
import type { SessionUser } from '#/lib/auth/session'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { AppearanceMenuItems } from './AppearanceMenuItems'
import { CountBadge } from './CountBadge'
import {
  MENU_CONTENT_CLASS,
  MENU_ITEM_CLASS,
  MENU_SEPARATOR_CLASS,
} from './menu-styles'
import { useSignOut } from './use-sign-out'

interface AccountMenuProps {
  user: SessionUser
  account: Account | null
}

export function AccountMenu({ user, account }: AccountMenuProps) {
  const { isSigningOut, signOut } = useSignOut()
  const unreadCount = account?.unreadConversations ?? 0

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <Button variant="ghost" size="icon">
          <InitialAvatar name={user.name} size="small" />
          <span className="sr-only">Your account</span>
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className={cn(MENU_CONTENT_CLASS, 'w-64')}
        >
          <div className="px-3 pt-1.5 pb-2">
            <p className="truncate type-ui font-medium">{user.name}</p>
            <p className="truncate type-small text-muted-foreground">
              {user.email}
            </p>
          </div>
          <DropdownMenu.Separator className={MENU_SEPARATOR_CLASS} />
          <DropdownMenu.Item asChild>
            <Link to={ROUTES.orders} className={MENU_ITEM_CLASS}>
              <PackageIcon aria-hidden="true" />
              Orders
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link to={ROUTES.messages} className={MENU_ITEM_CLASS}>
              <MessageSquareIcon aria-hidden="true" />
              Messages
              {unreadCount === 0 ? null : (
                <>
                  <CountBadge count={unreadCount} className="ml-auto" />
                  <span className="sr-only">, {unreadLabel(unreadCount)}</span>
                </>
              )}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link to={ROUTES.sell} className={MENU_ITEM_CLASS}>
              <StoreIcon aria-hidden="true" />
              Selling
            </Link>
          </DropdownMenu.Item>
          {account?.admin === true ? (
            <DropdownMenu.Item asChild>
              <Link to={ROUTES.admin} className={MENU_ITEM_CLASS}>
                <ShieldIcon aria-hidden="true" />
                Admin
              </Link>
            </DropdownMenu.Item>
          ) : null}
          <DropdownMenu.Separator className={MENU_SEPARATOR_CLASS} />
          <AppearanceMenuItems />
          <DropdownMenu.Separator className={MENU_SEPARATOR_CLASS} />
          <DropdownMenu.Item
            disabled={isSigningOut}
            aria-busy={isSigningOut}
            onSelect={(event) => {
              event.preventDefault()
              void signOut()
            }}
            className={MENU_ITEM_CLASS}
          >
            <LogOutIcon aria-hidden="true" />
            {isSigningOut ? 'Signing out…' : 'Sign out'}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
