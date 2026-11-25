import {
  attributesInCategory,
  type Catalogue,
  categoryTrail,
  findCategory,
  findGrade,
  findVertical,
  formatMoney,
  gradeListing,
  listingDetails,
} from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import { Stack } from 'expo-router/stack'
import { RefreshControl, ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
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
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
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
      <View style={{ paddingHorizontal: SPACE.lg, gap: SPACE.lg }}>
        <View style={{ gap: SPACE.xs }}>
          {vertical === null ? null : (
            <AppText variant="caption" tone="muted">
              {[vertical.name, ...trail.map((item) => item.name)].join(' / ')}
            </AppText>
          )}
          <AppText variant="display" selectable>
            {listing.title}
          </AppText>
          <AppText variant="title" tabular selectable>
            {formatMoney(listing.priceMinorUnits, listing.currency)}
          </AppText>
        </View>
        <View style={{ gap: SPACE.xs }}>
          <AppText variant="label">Condition: {listing.conditionLabel}</AppText>
          {conditionDescription === null ? null : (
            <AppText tone="muted">{conditionDescription}</AppText>
          )}
        </View>
        <BuyPanel listing={listing} isOwnListing={isOwnListing} />
        <View style={{ gap: SPACE.sm }}>
          <AppText variant="title">Description</AppText>
          <AppText selectable>{listing.description}</AppText>
        </View>
        <ListingDetails details={details} />
        {shop.data === undefined ? null : <SellerLink shop={shop.data} />}
        {isOwnListing ? null : (
          <>
            <Notice message={message.error} />
            <Button
              label="Message the seller"
              busyLabel="Opening conversation"
              variant={BUTTON_VARIANT.outline}
              busy={message.isRunning}
              onPress={() => requireSignIn(() => message.run(listing.id))}
            />
            <ReportListing listingId={listing.id} />
          </>
        )}
      </View>
    </ScrollView>
  )
}
