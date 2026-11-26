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
import { useRouter } from 'expo-router'
import { Stack } from 'expo-router/stack'
import { RefreshControl, ScrollView, View } from 'react-native'
import { ShippingText } from '@/components/marketplace/shipping'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Notice } from '@/components/ui/notice'
import { PriceText } from '@/components/ui/price-text'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { useSeller } from '@/features/account/queries'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { useStartConversation } from '@/features/messages/messaging'
import { ReportListing } from '@/features/reports/report-listing'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { BuyPanel } from './buy-panel'
import { ListingDetails } from './listing-details'
import { ListingGallery } from './listing-gallery'
import { useListing, useShop } from './queries'
import { SellerLink } from './seller-link'
import { StickyBuyBar } from './sticky-buy-bar'
import { useCartAction } from './use-cart-action'

const NOT_FOUND = 'This listing is no longer for sale.'

interface ListingScreenProps {
  catalogue: Catalogue
  listingId: string
}

export function ListingScreen({ catalogue, listingId }: ListingScreenProps) {
  const theme = useTheme()
  const router = useRouter()
  const requireSignIn = useRequireSignIn()
  const found = useListing(listingId)
  const shop = useShop(found.data?.sellerId)
  const seller = useSeller()
  const cartAction = useCartAction(listingId)
  const message = useStartConversation((conversationId) =>
    router.push({ pathname: '/messages/[id]', params: { id: conversationId } }),
  )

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

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: SPACE.xxl, gap: SPACE.lg }}
        refreshControl={
          <RefreshControl
            refreshing={found.isRefetching}
            onRefresh={() => void found.refetch()}
            tintColor={theme.primary}
          />
        }
      >
        <Stack.Screen options={{ title: listing.title }} />
        <ListingGallery title={listing.title} images={listing.images} />
        <View style={{ paddingHorizontal: SPACE.lg, gap: SPACE.xl }}>
          <View style={{ gap: SPACE.sm }}>
            {vertical === null ? null : (
              <AppText variant="small" tone="muted">
                {[vertical.name, ...trail.map((item) => item.name)].join(' / ')}
              </AppText>
            )}
            <AppText variant="title" selectable>
              {listing.title}
            </AppText>
            <View style={{ gap: SPACE.xxs }}>
              <PriceText
                minorUnits={listing.priceMinorUnits}
                currency={listing.currency}
                size="large"
              />
              <ShippingText
                variant="detail"
                shippingMinorUnits={listing.shippingMinorUnits}
                currency={listing.currency}
              />
            </View>
            <View
              accessible
              accessibilityLabel={`Condition: ${listing.conditionLabel}${conditionDescription === null ? '' : `. ${conditionDescription}`}`}
              style={{ gap: SPACE.xs, paddingTop: SPACE.xs }}
            >
              <Chip label={listing.conditionLabel} />
              {conditionDescription === null ? null : (
                <AppText variant="small" tone="muted">
                  {conditionDescription}
                </AppText>
              )}
            </View>
          </View>
          {shop.data === undefined ? null : <SellerLink shop={shop.data} />}
          <BuyPanel
            listing={listing}
            isOwnListing={isOwnListing}
            cartAction={cartAction}
          />
          <View style={{ gap: SPACE.sm }}>
            <AppText variant="heading">Description</AppText>
            <AppText selectable>{listing.description}</AppText>
          </View>
          <ListingDetails details={details} />
          {isOwnListing ? null : (
            <View style={{ gap: SPACE.sm }}>
              <Notice message={message.error} />
              <Button
                label="Message the seller"
                busyLabel="Opening conversation"
                icon="message"
                size={BUTTON_SIZE.lg}
                variant={BUTTON_VARIANT.outline}
                busy={message.isRunning}
                onPress={() => requireSignIn(() => message.run(listing.id))}
              />
              <ReportListing listingId={listing.id} />
            </View>
          )}
        </View>
      </ScrollView>
      {isOwnListing ? null : (
        <StickyBuyBar listing={listing} cartAction={cartAction} />
      )}
    </View>
  )
}
