import type { ApiFailure } from '@auctionhouse/api-client'
import { describeApiFailure, HTTP_STATUS } from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Button, BUTTON_VARIANT } from './button'

const CENTERED = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  padding: SPACE.xl,
  gap: SPACE.md,
} as const

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  const theme = useTheme()
  return (
    <View
      style={CENTERED}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <ActivityIndicator size="large" color={theme.primary} />
      <AppText tone="muted">{label}</AppText>
    </View>
  )
}

interface ErrorStateProps {
  failure: ApiFailure
  onRetry: () => void
  notFoundMessage?: string
}

export function ErrorState({ failure, onRetry, notFoundMessage }: ErrorStateProps) {
  const router = useRouter()
  const isSignedOut = failure.status === HTTP_STATUS.unauthorized
  const message =
    failure.status === HTTP_STATUS.notFound && notFoundMessage !== undefined
      ? notFoundMessage
      : describeApiFailure(failure)
  return (
    <View style={CENTERED}>
      <AppText
        selectable
        accessibilityRole="alert"
        style={{ textAlign: 'center' }}
      >
        {message}
      </AppText>
      {isSignedOut ? (
        <Button label="Sign in" onPress={() => router.push('/sign-in')} />
      ) : null}
      <Button
        label="Try again"
        variant={BUTTON_VARIANT.outline}
        onPress={onRetry}
      />
    </View>
  )
}

interface EmptyStateProps {
  title: string
  message?: string
  action?: ReactNode
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <View style={CENTERED}>
      <AppText variant="lead" style={{ textAlign: 'center', fontWeight: '600' }}>
        {title}
      </AppText>
      {message === undefined ? null : (
        <AppText tone="muted" style={{ textAlign: 'center' }}>
          {message}
        </AppText>
      )}
      {action}
    </View>
  )
}
