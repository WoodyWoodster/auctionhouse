import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import {
  CONTROL_HEIGHT,
  HAIRLINE,
  RADIUS,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const HEADLINE = 'Handmade, secondhand and music gear from independent sellers.'
const PROMISE = 'Fill one cart from as many sellers as you like, then pay once.'
const SEARCH_LABEL = 'Search all listings'
const SEARCH_PROMPT = 'Search pedals, jackets, mugs'

export function HomeHero() {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.lg }}>
      <View style={{ gap: SPACE.sm }}>
        <AppText variant="display">{HEADLINE}</AppText>
        <AppText variant="lead" tone="muted">
          {PROMISE}
        </AppText>
      </View>
      <Link href="/search" asChild>
        <Pressable
          accessibilityRole="search"
          accessibilityLabel={SEARCH_LABEL}
          accessibilityHint="Opens search"
          style={{
            minHeight: CONTROL_HEIGHT.lg,
            flexDirection: 'row',
            alignItems: 'center',
            gap: SPACE.sm,
            paddingHorizontal: SPACE.lg,
            borderRadius: RADIUS.lg,
            borderCurve: 'continuous',
            borderWidth: HAIRLINE,
            borderColor: theme.input,
            backgroundColor: theme.card,
            boxShadow: theme.shadowCard,
          }}
        >
          <Icon name="search" color={theme.primary} />
          <AppText tone="muted" numberOfLines={1} style={{ flex: 1 }}>
            {SEARCH_PROMPT}
          </AppText>
        </Pressable>
      </Link>
    </View>
  )
}
