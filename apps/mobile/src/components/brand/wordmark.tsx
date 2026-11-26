import { Text, type TextStyle, View } from 'react-native'
import { APP_NAME } from '@/lib/brand'
import { useTypeface } from '@/theme/fonts'
import { FONT_SIZE, MIN_TOUCH_TARGET } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const LETTERS = Array.from(APP_NAME.toLowerCase())

const LETTER_TILT: readonly TextStyle[] = [
  { transform: [{ rotate: '-6deg' }, { translateY: -1 }] },
  { transform: [{ rotate: '3deg' }, { translateY: 1 }] },
  { transform: [{ rotate: '-2deg' }] },
  { transform: [{ rotate: '6deg' }, { translateY: -1 }] },
  { transform: [{ rotate: '-3deg' }, { translateY: 2 }] },
  { transform: [{ rotate: '2deg' }] },
]

const WORDMARK_TRACKING = -0.6
const MAX_SCALE = 1.2

const SIZE = {
  default: FONT_SIZE.display - 3,
  large: FONT_SIZE.display + 10,
} as const

interface WordmarkProps {
  size?: keyof typeof SIZE
}

export function Wordmark({ size = 'default' }: WordmarkProps) {
  const theme = useTheme()
  const typeface = useTypeface()
  return (
    <View
      accessible
      accessibilityRole="header"
      accessibilityLabel={APP_NAME}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: MIN_TOUCH_TARGET,
      }}
    >
      {LETTERS.map((letter, index) => (
        <Text
          key={`${index}-${letter}`}
          maxFontSizeMultiplier={MAX_SCALE}
          style={[
            typeface('displayHeavy'),
            {
              fontSize: SIZE[size],
              letterSpacing: WORDMARK_TRACKING,
              color: index === 0 ? theme.primary : theme.foreground,
            },
            LETTER_TILT[index % LETTER_TILT.length],
          ]}
        >
          {letter}
        </Text>
      ))}
    </View>
  )
}
