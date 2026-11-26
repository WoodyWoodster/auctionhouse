import { View } from 'react-native'
import { HAIRLINE, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Icon } from './icon'

export const NOTICE_KIND = { error: 'error', status: 'status' } as const
export type NoticeKind = (typeof NOTICE_KIND)[keyof typeof NOTICE_KIND]

interface NoticeProps {
  message: string | null
  kind?: NoticeKind
}

export function Notice({ message, kind = NOTICE_KIND.error }: NoticeProps) {
  const theme = useTheme()
  if (message === null) {
    return null
  }
  const isError = kind === NOTICE_KIND.error
  return (
    <View
      accessibilityRole={isError ? 'alert' : 'text'}
      accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
      style={{
        flexDirection: 'row',
        gap: SPACE.sm,
        padding: SPACE.md,
        borderRadius: RADIUS.lg,
        borderCurve: 'continuous',
        borderWidth: HAIRLINE,
        borderColor: isError ? theme.destructive : theme.primarySoft,
        backgroundColor: isError ? theme.card : theme.primarySoft,
      }}
    >
      <Icon
        name={isError ? 'warning' : 'info'}
        color={isError ? theme.destructive : theme.primary}
      />
      <AppText variant="detail" selectable style={{ flex: 1 }}>
        {message}
      </AppText>
    </View>
  )
}
