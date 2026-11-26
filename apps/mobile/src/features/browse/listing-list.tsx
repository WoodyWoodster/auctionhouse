import type { GradedListing } from '@auctionhouse/api-client'
import { type ReactElement, useMemo } from 'react'
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  View,
} from 'react-native'
import { LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { ListingCard } from './listing-card'

const COLUMNS = 2
const END_REACHED_THRESHOLD = 0.6
const HEADER_COUNT = 1

const ROW_KIND = { bar: 'bar', empty: 'empty', listings: 'listings' } as const

type Row =
  | { kind: typeof ROW_KIND.bar }
  | { kind: typeof ROW_KIND.empty }
  | { kind: typeof ROW_KIND.listings; cells: readonly (GradedListing | null)[] }

const CONTENT_STYLE = {
  paddingTop: LAYOUT.gutter,
  paddingBottom: SPACE.xxl,
  gap: LAYOUT.gridRowGap,
  flexGrow: 1,
} as const
const GUTTER_STYLE = { paddingHorizontal: LAYOUT.gutter } as const
const HEADER_STYLE = {
  paddingHorizontal: LAYOUT.gutter,
  marginBottom: SPACE.md - LAYOUT.gridRowGap,
} as const
const GRID_ROW_STYLE = {
  flexDirection: 'row',
  gap: LAYOUT.gridColumnGap,
  paddingHorizontal: LAYOUT.gutter,
} as const
const CELL_STYLE = { flex: 1 } as const
const FOOTER_STYLE = {
  paddingHorizontal: LAYOUT.gutter,
  paddingTop: LAYOUT.sectionGap - LAYOUT.gridRowGap,
  gap: LAYOUT.sectionGap,
} as const

function gridRows(listings: readonly GradedListing[]): Row[] {
  const rows: Row[] = []
  for (let start = 0; start < listings.length; start += COLUMNS) {
    const items = listings.slice(start, start + COLUMNS)
    const blanks = new Array<null>(COLUMNS - items.length).fill(null)
    rows.push({ kind: ROW_KIND.listings, cells: [...items, ...blanks] })
  }
  return rows
}

function keyOf(row: Row, index: number): string {
  return row.kind === ROW_KIND.listings
    ? (row.cells[0]?.id ?? `row-${index}`)
    : row.kind
}

interface ListingListProps {
  listings: readonly GradedListing[]
  header?: ReactElement | null
  stickyBar?: ReactElement | null
  empty?: ReactElement | null
  footer?: ReactElement | null
  isRefreshing: boolean
  onRefresh: () => void
  isLoadingMore?: boolean
  onEndReached?: () => void
}

export function ListingList({
  listings,
  header = null,
  stickyBar = null,
  empty = null,
  footer = null,
  isRefreshing,
  onRefresh,
  isLoadingMore = false,
  onEndReached,
}: ListingListProps) {
  const theme = useTheme()
  const hasBar = stickyBar !== null
  const hasEmpty = empty !== null
  const rows = useMemo<Row[]>(() => {
    const body: Row[] =
      listings.length === 0 && hasEmpty
        ? [{ kind: ROW_KIND.empty }]
        : gridRows(listings)
    return hasBar ? [{ kind: ROW_KIND.bar }, ...body] : body
  }, [listings, hasBar, hasEmpty])

  function renderRow({ item }: { item: Row }) {
    if (item.kind === ROW_KIND.bar) {
      return stickyBar
    }
    if (item.kind === ROW_KIND.empty) {
      return <View style={GUTTER_STYLE}>{empty}</View>
    }
    return (
      <View style={GRID_ROW_STYLE}>
        {item.cells.map((listing, column) =>
          listing === null ? (
            <View key={`blank-${column}`} style={CELL_STYLE} />
          ) : (
            <ListingCard key={listing.id} listing={listing} />
          ),
        )}
      </View>
    )
  }

  return (
    <FlatList
      data={rows}
      keyExtractor={keyOf}
      renderItem={renderRow}
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={CONTENT_STYLE}
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      {...(hasBar
        ? { stickyHeaderIndices: [header === null ? 0 : HEADER_COUNT] }
        : {})}
      {...(header === null
        ? {}
        : { ListHeaderComponent: <View style={HEADER_STYLE}>{header}</View> })}
      {...(isLoadingMore || footer !== null
        ? {
            ListFooterComponent: (
              <View style={FOOTER_STYLE}>
                {isLoadingMore ? (
                  <ActivityIndicator
                    color={theme.primary}
                    accessibilityLabel="Loading more listings"
                  />
                ) : null}
                {footer}
              </View>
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
