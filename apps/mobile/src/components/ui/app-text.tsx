import { Text, type TextProps, type TextStyle } from 'react-native'
import { useTypeface } from '@/theme/fonts'
import {
  type FontWeightName,
  type Theme,
  TYPE,
  type TypeName,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export type TextVariant = TypeName

const HEADING_VARIANTS: ReadonlySet<TextVariant> = new Set<TextVariant>([
  'display',
  'titleXl',
  'titleLg',
  'titleMd',
  'titleSm',
])

const TONE = {
  default: 'foreground',
  muted: 'mutedForeground',
  subtle: 'subtle',
  brand: 'brandText',
  success: 'success',
  warning: 'warning',
  destructive: 'destructive',
  info: 'info',
  onPrimary: 'primaryForeground',
  onBrand: 'brandForeground',
} as const satisfies Record<string, keyof Theme>
export type TextTone = keyof typeof TONE

const TABULAR: TextStyle = { fontVariant: ['tabular-nums', 'lining-nums'] }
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
  const { weight: defaultWeight, ...metrics } = TYPE[variant]
  return (
    <Text
      {...(HEADING_VARIANTS.has(variant)
        ? { accessibilityRole: 'header' as const }
        : {})}
      {...rest}
      style={[
        metrics,
        typeface(weight ?? defaultWeight),
        { color: theme[TONE[tone]] },
        tabular ? TABULAR : null,
        centered ? CENTERED : null,
        style,
      ]}
    />
  )
}
