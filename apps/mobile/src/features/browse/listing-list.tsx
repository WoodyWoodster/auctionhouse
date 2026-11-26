import type { GradedListing } from '@auctionhouse/api-client'
import type { ReactElement } from 'react'
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  View,
} from 'react-native'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { ListingCard } from './listing-card'

const COLUMNS = 2
const END_REACHED_THRESHOLD = 0.6
const COLUMN_STYLE = { gap: SPACE.lg } as const
const CONTENT_STYLE = {
  padding: SPACE.lg,
  paddingBottom: SPACE.xxl,
  gap: SPACE.xl,
  flexGrow: 1,
} as const

function keyOf(item: GradedListing | null, index: number): string {
  return item === null ? `gap-${index}` : item.id
}

function renderCell({ item }: { item: GradedListing | null }) {
  return item === null ? (
    <View style={{ flex: 1 }} />
  ) : (
    <ListingCard listing={item} />
  )
}

interface ListingListProps {
  listings: readonly GradedListing[]
  header?: ReactElement | null
  empty?: ReactElement | null
  isRefreshing: boolean
  onRefresh: () => void
  isLoadingMore?: boolean
  onEndReached?: () => void
}

export function ListingList({
  listings,
  header = null,
  empty = null,
  isRefreshing,
  onRefresh,
  isLoadingMore = false,
  onEndReached,
}: ListingListProps) {
  const theme = useTheme()
  const padded: (GradedListing | null)[] =
    listings.length % COLUMNS === 0 ? [...listings] : [...listings, null]

  return (
    <FlatList
      data={padded}
      numColumns={COLUMNS}
      keyExtractor={keyOf}
      renderItem={renderCell}
      columnWrapperStyle={COLUMN_STYLE}
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={CONTENT_STYLE}
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      {...(header === null ? {} : { ListHeaderComponent: header })}
      {...(empty === null ? {} : { ListEmptyComponent: empty })}
      {...(isLoadingMore
        ? {
            ListFooterComponent: (
              <ActivityIndicator
                color={theme.primary}
                accessibilityLabel="Loading more listings"
              />
            ),
          }
        : {})}
      onEndReachedThreshold={END_REACHED_THRESHOLD}
      {...(onEndReached === undefined ? {} : { onEndReached })}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={theme.primary}
        />
      }
    />
  )
}
