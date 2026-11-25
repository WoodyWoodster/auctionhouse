import { View } from 'react-native'
import { RADIUS, SPACE } from '@/theme/tokens'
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
        borderRadius: RADIUS.md,
        borderCurve: 'continuous',
        borderWidth: 1,
        borderColor: isError ? theme.destructive : theme.border,
        backgroundColor: theme.card,
      }}
    >
      {isError ? <Icon name="warning" color={theme.destructive} /> : null}
      <AppText selectable style={{ flex: 1 }}>
        {message}
      </AppText>
    </View>
  )
}
