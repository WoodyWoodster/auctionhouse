import { Text, type TextProps, type TextStyle } from 'react-native'
import { FONT_SIZE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const VARIANT_STYLE = {
  body: { fontSize: FONT_SIZE.body, lineHeight: 23 },
  lead: { fontSize: FONT_SIZE.lead, lineHeight: 26 },
  caption: { fontSize: FONT_SIZE.caption, lineHeight: 18 },
  label: { fontSize: FONT_SIZE.body, lineHeight: 22, fontWeight: '600' },
  title: { fontSize: FONT_SIZE.title, lineHeight: 28, fontWeight: '700' },
  display: { fontSize: FONT_SIZE.display, lineHeight: 34, fontWeight: '700' },
} as const satisfies Record<string, TextStyle>

export type TextVariant = keyof typeof VARIANT_STYLE

const TONE = {
  default: 'foreground',
  muted: 'mutedForeground',
  primary: 'primary',
  destructive: 'destructive',
  onPrimary: 'primaryForeground',
} as const
export type TextTone = keyof typeof TONE

interface AppTextProps extends TextProps {
  variant?: TextVariant
  tone?: TextTone
  tabular?: boolean
}

export function AppText({
  variant = 'body',
  tone = 'default',
  tabular = false,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme()
  const isHeading = variant === 'title' || variant === 'display'
  return (
    <Text
      {...(isHeading ? { accessibilityRole: 'header' as const } : {})}
      {...rest}
      style={[
        VARIANT_STYLE[variant],
        { color: theme[TONE[tone]] },
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
    />
  )
}
