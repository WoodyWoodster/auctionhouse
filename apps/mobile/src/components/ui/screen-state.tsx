import type { ApiFailure } from '@auctionhouse/api-client'
import { describeApiFailure, HTTP_STATUS } from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Button, BUTTON_VARIANT } from './button'
import { Icon, type IconName } from './icon'

const CONTENT_MAX_WIDTH = 320

const CENTERED = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  padding: SPACE.xl,
  gap: SPACE.md,
} as const

const ACTIONS = {
  alignSelf: 'center',
  alignItems: 'stretch',
  width: '100%',
  maxWidth: CONTENT_MAX_WIDTH,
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
      <ActivityIndicator color={theme.mutedForeground} />
      <AppText variant="ui" tone="muted">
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
      <Icon
        name={isSignedOut ? 'lock' : 'warning'}
        size={ICON_SIZE.lg}
        color={isSignedOut ? theme.mutedForeground : theme.destructive}
      />
      <AppText
        selectable
        accessibilityRole="alert"
        centered
        style={{ maxWidth: CONTENT_MAX_WIDTH }}
      >
        {message}
      </AppText>
      <View style={ACTIONS}>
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
}

export function EmptyState({ title, message, action, icon }: EmptyStateProps) {
  const theme = useTheme()
  return (
    <View style={[CENTERED, { backgroundColor: theme.background }]}>
      {icon === undefined ? null : (
        <Icon name={icon} size={ICON_SIZE.lg} color={theme.mutedForeground} />
      )}
      <View style={{ gap: SPACE.xs, maxWidth: CONTENT_MAX_WIDTH }}>
        <AppText variant="titleMd" centered>
          {title}
        </AppText>
        {message === undefined ? null : (
          <AppText tone="muted" centered>
            {message}
          </AppText>
        )}
      </View>
      {action === undefined ? null : <View style={ACTIONS}>{action}</View>}
    </View>
  )
}
