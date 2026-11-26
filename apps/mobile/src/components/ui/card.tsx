import { View, type ViewProps } from 'react-native'
import { HAIRLINE, LAYOUT, RADIUS, SPACE, type Theme } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export const CARD_TONE = { panel: 'panel', surface: 'surface' } as const
export type CardTone = keyof typeof CARD_TONE

const TONE_BACKGROUND: Record<CardTone, keyof Theme> = {
  panel: 'card',
  surface: 'surface',
}

interface CardProps extends ViewProps {
  tone?: CardTone
}

export function Card({ tone = CARD_TONE.panel, style, ...rest }: CardProps) {
  const theme = useTheme()
  return (
    <View
      {...rest}
      style={[
        {
          borderRadius: RADIUS.lg,
          borderCurve: 'continuous',
          borderWidth: HAIRLINE,
          borderColor: theme.border,
          backgroundColor: theme[TONE_BACKGROUND[tone]],
          padding: LAYOUT.panelPadding,
          gap: SPACE.md,
        },
        style,
      ]}
    />
  )
}
