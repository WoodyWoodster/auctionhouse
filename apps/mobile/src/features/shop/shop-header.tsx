import type { Shop } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { BuyerReassurance } from '@/components/marketplace/buyer-reassurance'
import { showsRating } from '@/components/marketplace/rating'
import { RatingSummary } from '@/components/marketplace/rating-summary'
import { AppText } from '@/components/ui/app-text'
import { InitialAvatar } from '@/components/ui/initial-avatar'
import { SPACE } from '@/theme/tokens'
import {
  basedInLabel,
  FACT_SEPARATOR,
  joinedMonth,
  sellerKindLabel,
} from './seller-facts'

export function ShopHeader({ shop }: { shop: Shop }) {
  return (
    <View style={{ gap: SPACE.lg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACE.lg }}>
        <InitialAvatar name={shop.displayName} size="lg" />
        <View style={{ flex: 1, gap: SPACE.xxs }}>
          <AppText variant="titleLg" selectable>
            {shop.displayName}
          </AppText>
          <AppText variant="ui" tone="muted">
            {sellerKindLabel(shop)}
            {FACT_SEPARATOR}
            {basedInLabel(shop)}
          </AppText>
          <AppText variant="ui" tone="muted" tabular>
            Member since {joinedMonth(shop)}
          </AppText>
          {showsRating(shop.reviews) ? (
            <RatingSummary summary={shop.reviews} />
          ) : null}
        </View>
      </View>
      <BuyerReassurance />
    </View>
  )
}
