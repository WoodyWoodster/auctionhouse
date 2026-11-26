import {
  type Catalogue,
  gradeListings,
  NO_FILTERS,
  type Shop,
} from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import { useMemo } from 'react'
import { ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { ListingCard } from '@/features/browse/listing-card'
import { useBrowse } from '@/features/browse/queries'
import { LAYOUT, SPACE } from '@/theme/tokens'

const SHELF_LIMIT = 8
const SHELF_CARD_WIDTH = 160

interface MoreFromSellerProps {
  catalogue: Catalogue
  shop: Shop
  currentListingId: string
}

export function MoreFromSeller({
  catalogue,
  shop,
  currentListingId,
}: MoreFromSellerProps) {
  const router = useRouter()
  const scope = useMemo(() => ({ sellerId: shop.id }), [shop.id])
  const browse = useBrowse(scope, NO_FILTERS)
  const firstPage = browse.data?.pages[0]
  const listings = useMemo(
    () =>
      gradeListings(
        catalogue,
        (firstPage?.listings ?? [])
          .filter((other) => other.id !== currentListingId)
          .slice(0, SHELF_LIMIT),
      ),
    [catalogue, firstPage, currentListingId],
  )

  if (listings.length === 0) {
    return null
  }

  return (
    <View style={{ gap: SPACE.md }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: SPACE.md,
          paddingLeft: LAYOUT.gutter,
          paddingRight: LAYOUT.gutter - SPACE.sm,
        }}
      >
        <AppText variant="titleMd" numberOfLines={2} style={{ flex: 1 }}>
          More from {shop.displayName}
        </AppText>
        <Button
          label="Visit shop"
          variant={BUTTON_VARIANT.quiet}
          accessibilityLabel={`Visit ${shop.displayName}'s shop`}
          onPress={() =>
            router.push({ pathname: '/shop/[id]', params: { id: shop.id } })
          }
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: LAYOUT.gutter,
          gap: LAYOUT.gridColumnGap,
        }}
      >
        {listings.map((listing) => (
          <View
            key={listing.id}
            style={{ flexDirection: 'row', width: SHELF_CARD_WIDTH }}
          >
            <ListingCard listing={listing} />
          </View>
        ))}
      </ScrollView>
    </View>
  )
}
