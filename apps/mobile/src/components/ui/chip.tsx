import { View } from 'react-native'
import { RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'

export function Chip({ label }: { label: string }) {
  const theme = useTheme()
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: SPACE.sm,
        paddingVertical: SPACE.xxs,
        borderRadius: RADIUS.sm,
        borderCurve: 'continuous',
        backgroundColor: theme.secondary,
      }}
    >
      <AppText variant="caption" weight="medium">
        {label}
      </AppText>
    </View>
  )
}
