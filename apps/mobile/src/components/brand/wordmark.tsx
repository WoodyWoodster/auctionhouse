import { Image } from 'expo-image'
import { View } from 'react-native'
import { APP_NAME } from '@/lib/brand'
import { MIN_TOUCH_TARGET } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import wordmarkSource from '../../../assets/wordmark.svg'

const ARTBOARD_ASPECT_RATIO = 421.77 / 156.11

const HEIGHT = { default: 32, large: 40 } as const

interface WordmarkProps {
  size?: keyof typeof HEIGHT
}

export function Wordmark({ size = 'default' }: WordmarkProps) {
  const theme = useTheme()
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={APP_NAME}
      style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' }}
    >
      <Image
        source={wordmarkSource}
        tintColor={theme.foreground}
        contentFit="contain"
        accessible={false}
        style={{ height: HEIGHT[size], aspectRatio: ARTBOARD_ASPECT_RATIO }}
      />
    </View>
  )
}
