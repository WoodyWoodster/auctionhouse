import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { CONTROL_HEIGHT, HAIRLINE, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const HEADLINE = 'One-of-a-kind finds. One checkout.'
const PROMISE =
  'Vintage, handmade and secondhand from independent sellers. Mix and match across shops, pay once, and you are covered until it arrives.'
const SEARCH_LABEL = 'Search all listings'
const SEARCH_PROMPT = 'Search for anything'

export function HomeHero() {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.lg }}>
      <View style={{ gap: SPACE.sm }}>
        <AppText variant="display">{HEADLINE}</AppText>
        <AppText tone="muted">{PROMISE}</AppText>
      </View>
      <Link href="/search" asChild>
        <Pressable
          accessibilityRole="search"
          accessibilityLabel={SEARCH_LABEL}
          accessibilityHint="Opens search"
        >
          {({ pressed }) => (
            <View
              style={{
                minHeight: CONTROL_HEIGHT.lg,
                flexDirection: 'row',
                alignItems: 'center',
                gap: SPACE.sm,
                paddingHorizontal: SPACE.md,
                borderRadius: RADIUS.md,
                borderCurve: 'continuous',
                borderWidth: HAIRLINE,
                borderColor: theme.controlBorder,
                backgroundColor: pressed ? theme.surface : theme.background,
              }}
            >
              <Icon name="search" color={theme.mutedForeground} />
              <AppText tone="subtle" numberOfLines={1} style={{ flex: 1 }}>
                {SEARCH_PROMPT}
              </AppText>
            </View>
          )}
        </Pressable>
      </Link>
    </View>
  )
}
