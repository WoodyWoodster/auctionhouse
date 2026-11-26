import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { APP_NAME } from '@/lib/brand'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const TRUST_LINES = [
  'Mix sellers, pay once',
  'Covered until it is in your hands',
  'No fees added at checkout',
  'Safe, encrypted checkout',
] as const

export function TrustLines() {
  const theme = useTheme()
  return (
    <View
      accessibilityLabel={`Buying on ${APP_NAME}`}
      style={{ gap: SPACE.xs }}
    >
      {TRUST_LINES.map((line) => (
        <View
          key={line}
          style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.sm }}
        >
          <Icon name="check" size={ICON_SIZE.sm} color={theme.mutedForeground} />
          <AppText variant="small" weight="medium" style={{ flex: 1 }}>
            {line}
          </AppText>
        </View>
      ))}
    </View>
  )
}
