import type { ApiFailure } from '@auctionhouse/api-client'
import { describeApiFailure, HTTP_STATUS } from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Button, BUTTON_VARIANT } from './button'
import type { IconName } from './icon'
import { ICON_BADGE_TONE, IconBadge, type IconBadgeTone } from './icon-badge'

const ACTIONS_MAX_WIDTH = 320

const CENTERED = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  padding: SPACE.xl,
  gap: SPACE.md,
} as const

const ACTIONS = {
  alignSelf: 'stretch',
  alignItems: 'stretch',
  gap: SPACE.sm,
  marginTop: SPACE.sm,
} as const

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  const theme = useTheme()
  return (
    <View
      style={[CENTERED, { backgroundColor: theme.background }]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator size="large" color={theme.primary} />
      <AppText variant="detail" tone="muted">
        {label}
      </AppText>
    </View>
  )
}

interface ErrorStateProps {
  failure: ApiFailure
  onRetry: () => void
  notFoundMessage?: string
}

export function ErrorState({ failure, onRetry, notFoundMessage }: ErrorStateProps) {
  const theme = useTheme()
  const router = useRouter()
  const isSignedOut = failure.status === HTTP_STATUS.unauthorized
  const message =
    failure.status === HTTP_STATUS.notFound && notFoundMessage !== undefined
      ? notFoundMessage
      : describeApiFailure(failure)
  return (
    <View style={[CENTERED, { backgroundColor: theme.background }]}>
      <IconBadge icon="warning" tone={ICON_BADGE_TONE.tag} />
      <AppText selectable accessibilityRole="alert" centered>
        {message}
      </AppText>
      <View style={[ACTIONS, { maxWidth: ACTIONS_MAX_WIDTH, width: '100%' }]}>
        {isSignedOut ? (
          <Button label="Sign in" onPress={() => router.push('/sign-in')} />
        ) : null}
        <Button
          label="Try again"
          variant={BUTTON_VARIANT.outline}
          onPress={onRetry}
        />
      </View>
    </View>
  )
}

interface EmptyStateProps {
  title: string
  message?: string
  action?: ReactNode
  icon?: IconName
  tone?: IconBadgeTone
}

export function EmptyState({
  title,
  message,
  action,
  icon = 'search',
  tone = ICON_BADGE_TONE.primary,
}: EmptyStateProps) {
  const theme = useTheme()
  return (
    <View style={[CENTERED, { backgroundColor: theme.background }]}>
      <IconBadge icon={icon} tone={tone} />
      <View style={{ gap: SPACE.xs }}>
        <AppText variant="heading" centered>
          {title}
        </AppText>
        {message === undefined ? null : (
          <AppText tone="muted" centered>
            {message}
          </AppText>
        )}
      </View>
      {action === undefined ? null : (
        <View style={[ACTIONS, { maxWidth: ACTIONS_MAX_WIDTH, width: '100%' }]}>
          {action}
        </View>
      )}
    </View>
  )
}
