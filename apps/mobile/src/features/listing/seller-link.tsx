import type { Shop } from '@auctionhouse/api-client'
import { TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { describeRating } from '@/components/marketplace/rating'
import { RatingSummary } from '@/components/marketplace/rating-summary'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { InitialAvatar } from '@/components/ui/initial-avatar'
import {
  HAIRLINE,
  MIN_TOUCH_TARGET,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function SellerLink({ shop }: { shop: Shop }) {
  const theme = useTheme()
  const traderStatus = TRADER_STATUS_LABEL[shop.traderStatus]
  return (
    <Link href={{ pathname: '/shop/[id]', params: { id: shop.id } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Sold by ${shop.displayName}, ${traderStatus}. ${describeRating(shop.reviews)}. Open shop`}
        style={{
          minHeight: MIN_TOUCH_TARGET,
          flexDirection: 'row',
          alignItems: 'center',
          gap: SPACE.md,
          paddingVertical: SPACE.md,
          borderTopWidth: HAIRLINE,
          borderBottomWidth: HAIRLINE,
          borderColor: theme.border,
        }}
      >
        <InitialAvatar name={shop.displayName} />
        <View style={{ flex: 1, gap: SPACE.xxs }}>
          <AppText variant="label" numberOfLines={1}>
            <AppText variant="small" tone="muted">
              Sold by{' '}
            </AppText>
            {shop.displayName}
          </AppText>
          <RatingSummary summary={shop.reviews} />
          <AppText variant="small" tone="muted">
            {traderStatus}
          </AppText>
        </View>
        <Icon name="chevron" color={theme.mutedForeground} />
      </Pressable>
    </Link>
  )
}
