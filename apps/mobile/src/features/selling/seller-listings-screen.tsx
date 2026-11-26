import { type Catalogue, gradeListings } from '@auctionhouse/api-client'
import { FlatList, RefreshControl, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { Separator } from '@/components/ui/separator'
import { AUTH_INTENT } from '@/features/auth/auth-intent'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { APP_NAME } from '@/lib/brand'
import { WEB_PATH } from '@/lib/config'
import { openWebsite } from '@/lib/open-website'
import { LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { SellerListingRow } from './seller-listing-row'
import { listingsSummary } from './seller-summary'
import { useSellerListings } from './selling'

const CREATE_LABEL = 'Create a listing on the website'
const CREATE_HINT = `Opens the ${APP_NAME} website in your browser`

function CreateListingButton() {
  return (
    <Button
      label={CREATE_LABEL}
      accessibilityHint={CREATE_HINT}
      variant={BUTTON_VARIANT.outline}
      icon="external"
      onPress={() => void openWebsite(WEB_PATH.sell)}
    />
  )
}

function ListingsHeader({ summary }: { summary: string }) {
  return (
    <View>
      <View
        style={{
          gap: SPACE.md,
          paddingHorizontal: LAYOUT.gutter,
          paddingVertical: SPACE.lg,
        }}
      >
        <AppText variant="ui" tone="muted" tabular>
          {summary}
        </AppText>
        <CreateListingButton />
      </View>
      <Separator />
    </View>
  )
}

export function SellerListingsScreen({ catalogue }: { catalogue: Catalogue }) {
  const theme = useTheme()
  const auth = useAuth()
  const listings = useSellerListings(auth.isSignedIn)

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="tag"
        title="Sign in to see your listings"
        message="Your listings and their status appear here."
        intent={AUTH_INTENT.sell}
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || listings.isPending) {
    return <LoadingState label="Loading your listings" />
  }
  if (listings.isError) {
    return (
      <ErrorState
        failure={failureOf(listings.error)}
        onRetry={() => void listings.refetch()}
      />
    )
  }
  return (
    <FlatList
      data={gradeListings(catalogue, listings.data)}
      keyExtractor={(listing) => listing.id}
      renderItem={({ item }) => <SellerListingRow listing={item} />}
      ItemSeparatorComponent={Separator}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={listings.isRefetching}
          onRefresh={() => void listings.refetch()}
          tintColor={theme.mutedForeground}
        />
      }
      {...(listings.data.length === 0
        ? {}
        : {
            ListHeaderComponent: (
              <ListingsHeader summary={listingsSummary(listings.data)} />
            ),
          })}
      ListEmptyComponent={
        <EmptyState
          icon="tag"
          title="No listings yet"
          message={`Listings are created on the ${APP_NAME} website. Once you have one, its status appears here.`}
          action={<CreateListingButton />}
        />
      }
    />
  )
}
