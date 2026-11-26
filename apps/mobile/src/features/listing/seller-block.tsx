import type { Shop } from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { describeRating, showsRating } from '@/components/marketplace/rating'
import { RatingSummary } from '@/components/marketplace/rating-summary'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { InitialAvatar } from '@/components/ui/initial-avatar'
import {
  basedInLabel,
  FACT_SEPARATOR,
  joinedMonth,
  sellerKindLabel,
} from '@/features/shop/seller-facts'
import { MIN_TOUCH_TARGET, PRESSED_OPACITY, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const HEADING = { known: 'Sold by', unknown: 'Seller' } as const

function SellerIdentity({ shop }: { shop: Shop }) {
  const theme = useTheme()
  const kind = sellerKindLabel(shop)
  const basedIn = basedInLabel(shop)
  const joined = `Joined ${joinedMonth(shop)}`
  const hasRating = showsRating(shop.reviews)
  return (
    <Link href={{ pathname: '/shop/[id]', params: { id: shop.id } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={[
          shop.displayName,
          kind,
          basedIn,
          joined,
          ...(hasRating ? [describeRating(shop.reviews)] : []),
        ].join(', ')}
        accessibilityHint="Opens this seller's shop"
      >
        {({ pressed }) => (
          <View
            style={{
              minHeight: MIN_TOUCH_TARGET,
              flexDirection: 'row',
              alignItems: 'center',
              gap: SPACE.md,
              opacity: pressed ? PRESSED_OPACITY : 1,
            }}
          >
            <InitialAvatar name={shop.displayName} />
            <View style={{ flex: 1, gap: SPACE.xxs }}>
              <AppText variant="titleSm" accessibilityRole="text">
                {shop.displayName}
              </AppText>
              <AppText variant="small" tone="muted">
                {kind}
                {FACT_SEPARATOR}
                {basedIn}
              </AppText>
              <AppText variant="small" tone="muted" tabular>
                {joined}
              </AppText>
              {hasRating ? <RatingSummary summary={shop.reviews} /> : null}
            </View>
            <Icon name="chevron" color={theme.subtle} />
          </View>
        )}
      </Pressable>
    </Link>
  )
}

interface SellerBlockProps {
  shop: Shop | null
  children?: ReactNode
}

export function SellerBlock({ shop, children }: SellerBlockProps) {
  return (
    <View style={{ gap: SPACE.sm }}>
      <AppText variant="caption" tone="muted">
        {shop === null ? HEADING.unknown : HEADING.known}
      </AppText>
      {shop === null ? null : <SellerIdentity shop={shop} />}
      {children}
    </View>
  )
}
