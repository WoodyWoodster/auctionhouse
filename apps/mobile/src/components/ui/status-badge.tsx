import { View } from 'react-native'
import { withAlpha } from '@/theme/color'
import { HAIRLINE, RADIUS, SPACE, type Theme } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText, type TextTone } from './app-text'
import { Icon, type IconName } from './icon'

export const STATUS_TONE = {
  neutral: 'neutral',
  solid: 'solid',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
} as const
export type StatusTone = (typeof STATUS_TONE)[keyof typeof STATUS_TONE]

const BORDER_ALPHA = 0.35
const ICON_SIZE_PX = 12

interface ToneSpec {
  text: TextTone
  ink: keyof Theme
  icon: IconName | null
}

const TONE: Record<StatusTone, ToneSpec> = {
  neutral: { text: 'muted', ink: 'mutedForeground', icon: null },
  solid: { text: 'onPrimary', ink: 'primaryForeground', icon: null },
  success: { text: 'success', ink: 'success', icon: 'check' },
  warning: { text: 'warning', ink: 'warning', icon: 'warning' },
  danger: { text: 'destructive', ink: 'destructive', icon: 'warning' },
  info: { text: 'info', ink: 'info', icon: 'info' },
}

function frameFor(tone: StatusTone, theme: Theme) {
  if (tone === STATUS_TONE.solid) {
    return { borderColor: theme.primary, backgroundColor: theme.primary }
  }
  return {
    borderColor:
      tone === STATUS_TONE.neutral
        ? theme.borderStrong
        : withAlpha(theme[TONE[tone].ink], BORDER_ALPHA),
    backgroundColor: theme.background,
  }
}

interface StatusBadgeProps {
  label: string
  tone?: StatusTone
}

export function StatusBadge({ label, tone = STATUS_TONE.neutral }: StatusBadgeProps) {
  const theme = useTheme()
  const spec = TONE[tone]
  return (
    <View
      style={[
        {
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: SPACE.xs,
          paddingHorizontal: SPACE.sm - SPACE.xxs,
          paddingVertical: SPACE.xxs,
          borderRadius: RADIUS.sm,
          borderWidth: HAIRLINE,
        },
        frameFor(tone, theme),
      ]}
    >
      {spec.icon === null ? null : (
        <Icon name={spec.icon} size={ICON_SIZE_PX} color={theme[spec.ink]} />
      )}
      <AppText variant="caption" tone={spec.text} style={{ flexShrink: 1 }}>
        {label}
      </AppText>
    </View>
  )
}
