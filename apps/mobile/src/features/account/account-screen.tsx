import type { Seller } from '@auctionhouse/api-client'
import { TRADER_STATUS_LABEL, unreadLabel } from '@auctionhouse/api-client'
import { useQueryClient } from '@tanstack/react-query'
import { type Href, Link } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon, type IconName } from '@/components/ui/icon'
import { Notice } from '@/components/ui/notice'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { describeAuthFailure } from '@/features/auth/auth-messages'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { authClient } from '@/lib/auth/auth-client'
import { WEB_PATH, type WebPath } from '@/lib/config'
import { openWebsite } from '@/lib/open-website'
import { QUERY_KEY } from '@/lib/query/keys'
import { MIN_TOUCH_TARGET, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { useAccount, useSeller } from './queries'
import { APP_NAME } from '@/lib/brand'

const WEBSITE_NOTE = `Creating listings, adding photos and payout setup happen on the ${APP_NAME} website for now. The website opens in your browser, where you may need to sign in again.`

interface RowProps {
  label: string
  detail?: string
  icon?: IconName
}

function RowContent({ label, detail, icon = 'chevron' }: RowProps) {
  const theme = useTheme()
  return (
    <View
      style={{
        minHeight: MIN_TOUCH_TARGET,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACE.md,
      }}
    >
      <View style={{ flex: 1 }}>
        <AppText variant="label">{label}</AppText>
        {detail === undefined ? null : <AppText tone="muted">{detail}</AppText>}
      </View>
      <Icon name={icon} color={theme.mutedForeground} />
    </View>
  )
}

function NavRow({ href, ...row }: RowProps & { href: Href }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link">
        <RowContent {...row} />
      </Pressable>
    </Link>
  )
}

function WebsiteRow({ path, ...row }: RowProps & { path: WebPath }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint={`Opens the ${APP_NAME} website in your browser`}
      onPress={() => void openWebsite(path)}
    >
      <RowContent {...row} icon="external" />
    </Pressable>
  )
}

function payoutLabel(seller: Seller): string {
  if (seller.payoutsActive) {
    return 'Payouts active'
  }
  return seller.hasStartedPayoutSetup
    ? 'Payout setup not finished'
    : 'Payouts not set up'
}

function SellingSection({ seller }: { seller: Seller | null }) {
  if (seller === null) {
    return (
      <Card>
        <AppText variant="title">Selling</AppText>
        <AppText>
          You do not have a seller profile yet. Set one up on the website to
          start listing items.
        </AppText>
        <WebsiteRow label="Start selling on the website" path={WEB_PATH.sell} />
        <AppText variant="caption" tone="muted">
          {WEBSITE_NOTE}
        </AppText>
      </Card>
    )
  }
  return (
    <Card>
      <AppText variant="title">Selling</AppText>
      <View style={{ gap: SPACE.xs }}>
        <AppText variant="label">{seller.displayName}</AppText>
        <AppText tone="muted">{TRADER_STATUS_LABEL[seller.traderStatus]}</AppText>
        <StatusBadge
          label={payoutLabel(seller)}
          needsAction={!seller.payoutsActive}
        />
      </View>
      <NavRow
        label="Your listings"
        detail="Status and removal reasons"
        href="/selling/listings"
      />
      <NavRow
        label="Your sales"
        detail="Addresses and marking items as shipped"
        href="/selling/sales"
      />
      <WebsiteRow label="Create a listing on the website" path={WEB_PATH.sell} />
      <WebsiteRow
        label="Payout setup on the website"
        path={WEB_PATH.sellOnboarding}
      />
      <AppText variant="caption" tone="muted">
        {WEBSITE_NOTE}
      </AppText>
    </Card>
  )
}

export function AccountScreen() {
  const theme = useTheme()
  const auth = useAuth()
  const queryClient = useQueryClient()
  const account = useAccount()
  const seller = useSeller()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  if (auth.status === AUTH_STATUS.loading) {
    return <LoadingState />
  }
  if (auth.user === null) {
    return (
      <SignInPrompt
        title={`Sign in to ${APP_NAME}`}
        message="See your orders and messages, and manage what you sell."
      />
    )
  }

  async function signOut() {
    setIsSigningOut(true)
    setSignOutError(null)
    const { error } = await authClient.signOut()
    setIsSigningOut(false)
    if (error === null) {
      queryClient.removeQueries({ queryKey: QUERY_KEY.private })
    } else {
      setSignOutError(describeAuthFailure(error))
    }
  }

  const unread = account.data?.unreadConversations ?? 0

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.lg }}
    >
      <View style={{ gap: 2 }}>
        <AppText variant="display">{auth.user.name}</AppText>
        <AppText tone="muted" selectable>
          {auth.user.email}
        </AppText>
      </View>
      <Card>
        <AppText variant="title">Buying</AppText>
        <NavRow
          label="Your orders"
          detail="Delivery status, problems and reviews"
          href="/orders"
        />
        <NavRow
          label="Messages"
          detail={unread === 0 ? 'No unread conversations' : unreadLabel(unread)}
          href="/messages"
        />
      </Card>
      {seller.isPending ? (
        <LoadingState label="Loading your seller profile" />
      ) : seller.isError ? (
        <ErrorState
          failure={failureOf(seller.error)}
          onRetry={() => void seller.refetch()}
        />
      ) : (
        <SellingSection seller={seller.data} />
      )}
      <Notice message={signOutError} />
      <Button
        label="Sign out"
        busyLabel="Signing out"
        variant={BUTTON_VARIANT.outline}
        busy={isSigningOut}
        onPress={() => void signOut()}
      />
    </ScrollView>
  )
}
