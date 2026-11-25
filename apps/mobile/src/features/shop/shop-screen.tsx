import {
  type Catalogue,
  formatDate,
  NO_FILTERS,
  REGION_LABEL,
  type Shop,
  type ShopReview,
  TRADER_STATUS_LABEL,
} from '@auctionhouse/api-client'
import { Stack } from 'expo-router/stack'
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { describeRating, ratingLabel } from '@/components/marketplace/rating'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { BrowseView } from '@/features/browse/browse-view'
import { useShop, useShopReviews } from '@/features/listing/queries'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'

const REVIEW_PREVIEW_COUNT = 3
const NOT_FOUND = 'This shop could not be found.'

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`}>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      <AppText>{value}</AppText>
    </View>
  )
}

function ShopHeader({ shop }: { shop: Shop }) {
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="display">{shop.displayName}</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.lg }}>
        <Fact label="Selling as" value={TRADER_STATUS_LABEL[shop.traderStatus]} />
        <Fact label="Based in" value={REGION_LABEL[shop.region]} />
        <Fact label="Selling since" value={formatDate(shop.createdAt)} />
        <Fact label="Reviews" value={describeRating(shop.reviews)} />
      </View>
    </View>
  )
}

function ShopReviews({ reviews }: { reviews: readonly ShopReview[] }) {
  const [showsAll, setShowsAll] = useState(false)
  if (reviews.length === 0) {
    return null
  }
  const shown = showsAll ? reviews : reviews.slice(0, REVIEW_PREVIEW_COUNT)
  return (
    <View style={{ gap: SPACE.md }}>
      <AppText variant="title">Reviews</AppText>
      {shown.map((review) => (
        <Card key={review.id}>
          <AppText variant="label">{ratingLabel(review.rating)}</AppText>
          {review.body === '' ? null : <AppText selectable>{review.body}</AppText>}
          <AppText variant="caption" tone="muted">
            {review.buyerName}, {formatDate(review.createdAt)}
          </AppText>
        </Card>
      ))}
      {reviews.length > REVIEW_PREVIEW_COUNT && !showsAll ? (
        <Button
          label={`Show all ${reviews.length} reviews`}
          variant={BUTTON_VARIANT.outline}
          onPress={() => setShowsAll(true)}
        />
      ) : null}
    </View>
  )
}

interface ShopScreenProps {
  catalogue: Catalogue
  shopId: string
}

export function ShopScreen({ catalogue, shopId }: ShopScreenProps) {
  const [filters, setFilters] = useState(NO_FILTERS)
  const shop = useShop(shopId)
  const reviews = useShopReviews(shopId)
  const scope = useMemo(() => ({ sellerId: shopId }), [shopId])

  if (shop.isPending) {
    return <LoadingState label="Loading shop" />
  }
  if (shop.isError) {
    return (
      <ErrorState
        failure={failureOf(shop.error)}
        onRetry={() => void shop.refetch()}
        notFoundMessage={NOT_FOUND}
      />
    )
  }

  return (
    <>
      <Stack.Screen options={{ title: shop.data.displayName }} />
      <BrowseView
        catalogue={catalogue}
        scope={scope}
        filters={filters}
        onFiltersChange={setFilters}
        emptyTitle="This shop has nothing for sale right now."
        header={
          <View style={{ gap: SPACE.xl }}>
            <ShopHeader shop={shop.data} />
            <ShopReviews reviews={reviews.data ?? []} />
            <AppText variant="title">Listings</AppText>
          </View>
        }
      />
    </>
  )
}
