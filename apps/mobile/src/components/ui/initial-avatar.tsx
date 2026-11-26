import { View } from 'react-native'
import { AVATAR_SIZE, RADIUS } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText, type TextVariant } from './app-text'

type AvatarSize = keyof typeof AVATAR_SIZE

const INITIAL_VARIANT: Record<AvatarSize, TextVariant> = {
  sm: 'caption',
  md: 'body',
  lg: 'titleLg',
}

interface InitialAvatarProps {
  name: string
  size?: AvatarSize
}

export function InitialAvatar({ name, size = 'md' }: InitialAvatarProps) {
  const theme = useTheme()
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: AVATAR_SIZE[size],
        height: AVATAR_SIZE[size],
        borderRadius: RADIUS.full,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.secondary,
      }}
    >
      <AppText
        variant={INITIAL_VARIANT[size]}
        weight="semibold"
        accessibilityRole="text"
        allowFontScaling={false}
      >
        {name.trim().charAt(0).toUpperCase()}
      </AppText>
    </View>
  )
}
