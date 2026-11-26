import { unreadLabel } from '@auctionhouse/api-client'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { InitialAvatar } from '@/components/ui/initial-avatar'
import { Notice } from '@/components/ui/notice'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { describeAuthFailure } from '@/features/auth/auth-messages'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { authClient } from '@/lib/auth/auth-client'
import { APP_NAME } from '@/lib/brand'
import { QUERY_KEY } from '@/lib/query/keys'
import { LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AccountSection, NavRow } from './account-rows'
import { useAccount, useSeller } from './queries'
import { SellingSection } from './selling-section'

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
      contentContainerStyle={{
        paddingVertical: SPACE.xl,
        gap: LAYOUT.sectionGap,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: SPACE.lg,
          paddingHorizontal: LAYOUT.gutter,
        }}
      >
        <InitialAvatar name={auth.user.name} size="lg" />
        <View style={{ flex: 1, gap: SPACE.xxs }}>
          <AppText variant="titleLg">{auth.user.name}</AppText>
          <AppText variant="ui" tone="muted" selectable>
            {auth.user.email}
          </AppText>
        </View>
      </View>
      <AccountSection title="Buying">
        <NavRow
          icon="bag"
          label="Your orders"
          detail="Delivery status, problems and reviews"
          href="/orders"
        />
        <NavRow
          icon="message"
          label="Messages"
          detail={unread === 0 ? 'No unread conversations' : unreadLabel(unread)}
          href="/messages"
        />
      </AccountSection>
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
      <View style={{ gap: SPACE.md, paddingHorizontal: LAYOUT.gutter }}>
        <Notice message={signOutError} />
        <Button
          label="Sign out"
          busyLabel="Signing out"
          variant={BUTTON_VARIANT.outline}
          busy={isSigningOut}
          onPress={() => void signOut()}
        />
      </View>
    </ScrollView>
  )
}
