import { View, type ViewProps, type ViewStyle } from 'react-native'
import { HAIRLINE, RADIUS, SPACE, type Theme } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export const CARD_TONE = {
  raised: 'raised',
  quiet: 'quiet',
  soft: 'soft',
  muted: 'muted',
} as const
export type CardTone = keyof typeof CARD_TONE

const TONE_STYLE: Record<CardTone, (theme: Theme) => ViewStyle> = {
  raised: (theme) => ({
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: HAIRLINE,
    boxShadow: theme.shadowCard,
  }),
  quiet: (theme) => ({
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: HAIRLINE,
    boxShadow: theme.shadowControl,
  }),
  soft: (theme) => ({ backgroundColor: theme.primarySoft }),
  muted: (theme) => ({ backgroundColor: theme.muted }),
}

interface CardProps extends ViewProps {
  tone?: CardTone
}

export function Card({ tone = CARD_TONE.quiet, style, ...rest }: CardProps) {
  const theme = useTheme()
  return (
    <View
      {...rest}
      style={[
        {
          borderRadius: RADIUS.xxl,
          borderCurve: 'continuous',
          padding: SPACE.lg,
          gap: SPACE.md,
        },
        TONE_STYLE[tone](theme),
        style,
      ]}
    />
  )
}
