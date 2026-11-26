import type { Category, Vertical } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { MIN_TOUCH_TARGET, PRESSED_OPACITY, TYPE } from '@/theme/tokens'

const TRAIL_SEPARATOR = ' / '
const HIT_SLOP = (MIN_TOUCH_TARGET - TYPE.small.lineHeight) / 2

interface CategoryLinkProps {
  vertical: Vertical
  trail: readonly Category[]
}

export function CategoryLink({ vertical, trail }: CategoryLinkProps) {
  const names = [vertical.name, ...trail.map((item) => item.name)]
  const category = trail.at(-1)
  return (
    <Link
      href={{
        pathname: '/browse/[verticalId]',
        params:
          category === undefined
            ? { verticalId: vertical.id }
            : { verticalId: vertical.id, category: category.id },
      }}
      asChild
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Browse ${names.join(', ')}`}
        hitSlop={{ top: HIT_SLOP, bottom: HIT_SLOP }}
        style={{ alignSelf: 'flex-start' }}
      >
        {({ pressed }) => (
          <View style={{ opacity: pressed ? PRESSED_OPACITY : 1 }}>
            <AppText variant="small" tone="muted">
              {names.join(TRAIL_SEPARATOR)}
            </AppText>
          </View>
        )}
      </Pressable>
    </Link>
  )
}
