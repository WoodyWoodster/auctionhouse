import { View, type ViewProps } from 'react-native'
import { RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function Card({ style, ...rest }: ViewProps) {
  const theme = useTheme()
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: RADIUS.lg,
          borderCurve: 'continuous',
          padding: SPACE.lg,
          gap: SPACE.md,
        },
        style,
      ]}
    />
  )
}
