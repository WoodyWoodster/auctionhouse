import { View } from 'react-native'
import { withAlpha } from '@/theme/color'
import { HAIRLINE, RADIUS, SPACE, type Theme } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Icon, type IconName } from './icon'

export const NOTICE_KIND = {
  error: 'error',
  status: 'status',
  success: 'success',
  warning: 'warning',
} as const
export type NoticeKind = (typeof NOTICE_KIND)[keyof typeof NOTICE_KIND]

const ERROR_BORDER_ALPHA = 0.4

const KIND_ICON: Record<NoticeKind, IconName> = {
  error: 'warning',
  status: 'info',
  success: 'check',
  warning: 'warning',
}

const KIND_COLOR: Record<NoticeKind, keyof Theme> = {
  error: 'destructive',
  status: 'info',
  success: 'success',
  warning: 'warning',
}

interface NoticeProps {
  message: string | null
  kind?: NoticeKind
  title?: string
}

export function Notice({ message, kind = NOTICE_KIND.error, title }: NoticeProps) {
  const theme = useTheme()
  if (message === null) {
    return null
  }
  const isError = kind === NOTICE_KIND.error
  const color = theme[KIND_COLOR[kind]]
  return (
    <View
      accessibilityRole={isError ? 'alert' : 'text'}
      accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
      style={{
        flexDirection: 'row',
        gap: SPACE.md,
        paddingHorizontal: SPACE.lg,
        paddingVertical: SPACE.md,
        borderRadius: RADIUS.lg,
        borderCurve: 'continuous',
        borderWidth: HAIRLINE,
        borderColor: isError ? withAlpha(color, ERROR_BORDER_ALPHA) : theme.border,
        backgroundColor: isError ? theme.background : theme.surface,
      }}
    >
      <View style={{ paddingTop: SPACE.xxs }}>
        <Icon name={KIND_ICON[kind]} color={color} />
      </View>
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        {title === undefined ? null : (
          <AppText variant="ui" weight="semibold">
            {title}
          </AppText>
        )}
        <AppText variant="ui" tone={isError ? 'destructive' : 'default'} selectable>
          {message}
        </AppText>
      </View>
    </View>
  )
}
