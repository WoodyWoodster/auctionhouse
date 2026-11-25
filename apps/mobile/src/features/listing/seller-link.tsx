import type { Shop } from '@auctionhouse/api-client'
import { TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { describeRating } from '@/components/marketplace/rating'
import { AppText } from '@/components/ui/app-text'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { MIN_TOUCH_TARGET, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function SellerLink({ shop }: { shop: Shop }) {
  const theme = useTheme()
  const rating = describeRating(shop.reviews)
  return (
    <Link href={{ pathname: '/shop/[id]', params: { id: shop.id } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Sold by ${shop.displayName}, ${TRADER_STATUS_LABEL[shop.traderStatus]}. ${rating}. Open shop`}
      >
        <Card
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            minHeight: MIN_TOUCH_TARGET,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="caption" tone="muted">
              Sold by
            </AppText>
            <AppText variant="lead" style={{ fontWeight: '700' }}>
              {shop.displayName}
            </AppText>
            <AppText tone="muted">
              {TRADER_STATUS_LABEL[shop.traderStatus]}
            </AppText>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.xs }}
            >
              <Icon name="star" color={theme.tag} size={16} />
              <AppText tabular>{rating}</AppText>
            </View>
          </View>
          <Icon name="chevron" color={theme.mutedForeground} />
        </Card>
      </Pressable>
    </Link>
  )
}
