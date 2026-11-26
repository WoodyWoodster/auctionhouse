import { type Href, Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import {
  CONTROL_HEIGHT,
  HAIRLINE,
  MIN_TOUCH_TARGET,
  RADIUS,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const HIT_SLOP = (MIN_TOUCH_TARGET - CONTROL_HEIGHT.md) / 2

interface LinkChipProps {
  label: string
  href: Href
  push?: boolean
}

export function LinkChip({ label, href, push = false }: LinkChipProps) {
  const theme = useTheme()
  return (
    <Link href={href} push={push} asChild>
      <Pressable
        accessibilityRole="link"
        hitSlop={{ top: HIT_SLOP, bottom: HIT_SLOP }}
      >
        {({ pressed }) => (
          <View
            style={{
              minHeight: CONTROL_HEIGHT.md,
              justifyContent: 'center',
              paddingHorizontal: SPACE.md,
              borderRadius: RADIUS.md,
              borderCurve: 'continuous',
              borderWidth: HAIRLINE,
              borderColor: theme.borderStrong,
              backgroundColor: pressed ? theme.surface : theme.background,
            }}
          >
            <AppText variant="ui" weight="medium" numberOfLines={1}>
              {label}
            </AppText>
          </View>
        )}
      </Pressable>
    </Link>
  )
}
