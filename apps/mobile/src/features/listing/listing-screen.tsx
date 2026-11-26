import {
  attributesInCategory,
  type Catalogue,
  categoryTrail,
  findCategory,
  findGrade,
  findVertical,
  gradeListing,
  listingDetails,
} from '@auctionhouse/api-client'
import { ListingStatus } from '@auctionhouse/domain'
import { Stack } from 'expo-router/stack'
import { RefreshControl, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppText } from '@/components/ui/app-text'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { Separator } from '@/components/ui/separator'
import { useSeller } from '@/features/account/queries'
import { ReportListing } from '@/features/reports/report-listing'
import { failureOf } from '@/lib/api/http'
import { CONTROL_HEIGHT, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { BuyPanel } from './buy-panel'
import { CategoryLink } from './category-link'
import { ListingDetails } from './listing-details'
import { ListingGallery } from './listing-gallery'
import { MessageSellerButton } from './message-seller-button'
import { MoreFromSeller } from './more-from-seller'
import { useListing, useShop } from './queries'
import { SellerBlock } from './seller-block'
import { StickyBuyBar } from './sticky-buy-bar'
import { useCartAction } from './use-cart-action'
import { useOnScreen } from './use-on-screen'

const NOT_FOUND = 'This listing is no longer for sale.'
const SCROLL_CHECK_INTERVAL_MS = 100
const STICKY_BAR_HEIGHT = CONTROL_HEIGHT.lg + SPACE.md * 2

interface ListingScreenProps {
  catalogue: Catalogue
  listingId: string
}

export function ListingScreen({ catalogue, listingId }: ListingScreenProps) {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const found = useListing(listingId)
  const shop = useShop(found.data?.sellerId)
  const seller = useSeller()
  const cartAction = useCartAction(listingId)
  const inlineButton = useOnScreen()

  if (found.isPending) {
    return <LoadingState label="Loading listing" />
  }
  if (found.isError) {
    return (
      <ErrorState
        failure={failureOf(found.error)}
        onRetry={() => void found.refetch()}
        notFoundMessage={NOT_FOUND}
      />
    )
  }

  const listing = gradeListing(catalogue, found.data)
  const category = findCategory(catalogue, listing.categoryId)
  const vertical = findVertical(catalogue, listing.verticalId)
  const trail = category === null ? [] : categoryTrail(catalogue, category)
  const conditionDescription =
    findGrade(catalogue, listing.verticalId, listing.conditionGrade)
      ?.description ?? null
  const details =
    category === null
      ? []
      : listingDetails(
          attributesInCategory(catalogue, category),
          listing.attributes,
        )
  const isOwnListing = seller.data?.id === listing.sellerId
  const isForSale = listing.status === ListingStatus.Active
  const canBuy = isForSale && !isOwnListing
  const sellerShop = shop.data ?? null

  return (
    <View
      ref={inlineButton.frameRef}
      onLayout={inlineButton.check}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <Stack.Screen options={{ title: listing.title }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        scrollEventThrottle={SCROLL_CHECK_INTERVAL_MS}
        onScroll={inlineButton.check}
        onScrollEndDrag={inlineButton.check}
        onMomentumScrollEnd={inlineButton.check}
        onContentSizeChange={inlineButton.check}
        contentContainerStyle={{
          gap: SPACE.xl,
          paddingBottom:
            SPACE.xxl + (canBuy ? STICKY_BAR_HEIGHT + insets.bottom : 0),
        }}
        refreshControl={
          <RefreshControl
            refreshing={found.isRefetching}
            onRefresh={() => void found.refetch()}
            tintColor={theme.primary}
          />
        }
      >
        <ListingGallery
          key={listing.id}
          title={listing.title}
          images={listing.images}
        />
        <View style={{ paddingHorizontal: LAYOUT.gutter, gap: SPACE.xl }}>
          <View style={{ gap: SPACE.sm }}>
            {vertical === null ? null : (
              <CategoryLink vertical={vertical} trail={trail} />
            )}
            <BuyPanel
              listing={listing}
              conditionDescription={conditionDescription}
              isOwnListing={isOwnListing}
              isForSale={isForSale}
              cartAction={cartAction}
              addToCartRef={inlineButton.targetRef}
              onAddToCartLayout={inlineButton.check}
            />
          </View>
          {sellerShop === null && isOwnListing ? null : (
            <>
              <Separator />
              <SellerBlock shop={sellerShop}>
                {isOwnListing ? null : (
                  <MessageSellerButton listingId={listing.id} />
                )}
              </SellerBlock>
            </>
          )}
          <Separator />
          <View style={{ gap: SPACE.sm }}>
            <AppText variant="titleMd">Description</AppText>
            <AppText selectable>{listing.description}</AppText>
          </View>
          <ListingDetails
            conditionLabel={listing.conditionLabel}
            details={details}
          />
        </View>
        {sellerShop === null ? null : (
          <MoreFromSeller
            catalogue={catalogue}
            shop={sellerShop}
            currentListingId={listing.id}
          />
        )}
        {canBuy ? (
          <View style={{ paddingHorizontal: LAYOUT.gutter }}>
            <ReportListing key={listing.id} listingId={listing.id} />
          </View>
        ) : null}
      </ScrollView>
      {canBuy && !inlineButton.isOnScreen ? (
        <StickyBuyBar listing={listing} cartAction={cartAction} />
      ) : null}
    </View>
  )
}
