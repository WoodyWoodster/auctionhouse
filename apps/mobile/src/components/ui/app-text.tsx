import { Text, type TextProps, type TextStyle } from 'react-native'
import { type FontWeightName, useTypeface } from '@/theme/fonts'
import { FONT_SIZE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

interface VariantSpec {
  style: TextStyle
  weight: FontWeightName
  isHeading?: boolean
}

const DISPLAY_TRACKING = -0.4

const VARIANT = {
  body: { style: { fontSize: FONT_SIZE.body, lineHeight: 24 }, weight: 'regular' },
  detail: { style: { fontSize: FONT_SIZE.detail, lineHeight: 21 }, weight: 'regular' },
  small: { style: { fontSize: FONT_SIZE.small, lineHeight: 20 }, weight: 'regular' },
  caption: { style: { fontSize: FONT_SIZE.caption, lineHeight: 18 }, weight: 'regular' },
  label: { style: { fontSize: FONT_SIZE.body, lineHeight: 22 }, weight: 'semibold' },
  lead: { style: { fontSize: FONT_SIZE.lead, lineHeight: 26 }, weight: 'regular' },
  heading: {
    style: {
      fontSize: FONT_SIZE.heading,
      lineHeight: 25,
      letterSpacing: DISPLAY_TRACKING,
    },
    weight: 'display',
    isHeading: true,
  },
  title: {
    style: {
      fontSize: FONT_SIZE.title,
      lineHeight: 29,
      letterSpacing: DISPLAY_TRACKING,
    },
    weight: 'display',
    isHeading: true,
  },
  display: {
    style: {
      fontSize: FONT_SIZE.display,
      lineHeight: 33,
      letterSpacing: DISPLAY_TRACKING * 2,
    },
    weight: 'display',
    isHeading: true,
  },
} as const satisfies Record<string, VariantSpec>

export type TextVariant = keyof typeof VARIANT

const TONE = {
  default: 'foreground',
  muted: 'mutedForeground',
  primary: 'primary',
  destructive: 'destructive',
  onPrimary: 'primaryForeground',
  onTag: 'tagForeground',
  onTagSoft: 'tagSoftForeground',
} as const
export type TextTone = keyof typeof TONE

const TABULAR: TextStyle = { fontVariant: ['tabular-nums'] }
const CENTERED: TextStyle = { textAlign: 'center' }

interface AppTextProps extends TextProps {
  variant?: TextVariant
  tone?: TextTone
  weight?: FontWeightName
  tabular?: boolean
  centered?: boolean
}

export function AppText({
  variant = 'body',
  tone = 'default',
  weight,
  tabular = false,
  centered = false,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme()
  const typeface = useTypeface()
  const spec: VariantSpec = VARIANT[variant]
  return (
    <Text
      {...(spec.isHeading === true ? { accessibilityRole: 'header' as const } : {})}
      {...rest}
      style={[
        spec.style,
        typeface(weight ?? spec.weight),
        { color: theme[TONE[tone]] },
        tabular ? TABULAR : null,
        centered ? CENTERED : null,
        style,
      ]}
    />
  )
}
