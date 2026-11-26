import { type Catalogue, NO_FILTERS } from '@auctionhouse/api-client'
import { Stack } from 'expo-router/stack'
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { BrowseView } from '@/features/browse/browse-view'
import { useShop, useShopReviews } from '@/features/listing/queries'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'
import { ShopHeader } from './shop-header'
import { ShopReviews } from './shop-reviews'

const NOT_FOUND = 'This shop could not be found.'
const EMPTY_TITLE = 'This shop has nothing for sale right now.'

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
        emptyTitle={EMPTY_TITLE}
        header={
          <View style={{ gap: SPACE.xl }}>
            <ShopHeader shop={shop.data} />
            <ShopReviews
              summary={shop.data.reviews}
              reviews={reviews.data ?? []}
            />
            <AppText variant="titleMd">For sale</AppText>
          </View>
        }
      />
    </>
  )
}
