import { Text, View } from 'react-native'
import { useTypeface } from '@/theme/fonts'
import { AVATAR_SIZE, FONT_SIZE, RADIUS } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const INITIAL_SIZE = {
  md: FONT_SIZE.lead,
  lg: FONT_SIZE.display,
} as const

interface InitialAvatarProps {
  name: string
  size?: keyof typeof AVATAR_SIZE
}

export function InitialAvatar({ name, size = 'md' }: InitialAvatarProps) {
  const theme = useTheme()
  const typeface = useTypeface()
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: AVATAR_SIZE[size],
        height: AVATAR_SIZE[size],
        borderRadius: RADIUS.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.primarySoft,
      }}
    >
      <Text
        allowFontScaling={false}
        style={[
          typeface('display'),
          { fontSize: INITIAL_SIZE[size], color: theme.primary },
        ]}
      >
        {name.trim().charAt(0).toUpperCase()}
      </Text>
    </View>
  )
}
