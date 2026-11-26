import { type ListingSort, SORT_LABEL } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { HAIRLINE, LAYOUT, SPACE, TYPE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

interface BrowseToolbarProps {
  summary: string
  showsTools: boolean
  filterCount: number
  sort: ListingSort | null
  onFilter: () => void
  onSort: () => void
}

export function BrowseToolbar({
  summary,
  showsTools,
  filterCount,
  sort,
  onFilter,
  onSort,
}: BrowseToolbarProps) {
  const theme = useTheme()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACE.sm,
        paddingHorizontal: LAYOUT.gutter,
        paddingVertical: SPACE.sm,
        borderBottomWidth: HAIRLINE,
        borderBottomColor: theme.border,
        backgroundColor: theme.background,
      }}
    >
      {showsTools ? (
        <>
          <Button
            label={filterCount === 0 ? 'Filter' : `Filter (${filterCount})`}
            accessibilityLabel={
              filterCount === 0 ? 'Filter' : `Filter, ${filterCount} applied`
            }
            icon="filter"
            variant={BUTTON_VARIANT.outline}
            onPress={onFilter}
          />
          <Button
            label="Sort"
            accessibilityLabel={
              sort === null ? 'Sort' : `Sort, ${SORT_LABEL[sort]}`
            }
            variant={BUTTON_VARIANT.outline}
            onPress={onSort}
          />
        </>
      ) : null}
      <AppText
        variant="ui"
        tone="muted"
        tabular
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={{
          flex: 1,
          minHeight: TYPE.ui.lineHeight,
          textAlign: showsTools ? 'right' : 'left',
        }}
      >
        {summary}
      </AppText>
    </View>
  )
}
