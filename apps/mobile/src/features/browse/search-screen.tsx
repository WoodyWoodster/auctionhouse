import {
  BROWSE_LIMITS,
  type Catalogue,
  NO_FILTERS,
  onFirstPage,
} from '@auctionhouse/api-client'
import { useState } from 'react'
import { TextInput, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { FONT_SIZE, MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import type { BrowseScope } from './browse-query'
import { BrowseView } from './browse-view'

const EVERYTHING: BrowseScope = {}

export function SearchScreen({ catalogue }: { catalogue: Catalogue }) {
  const theme = useTheme()
  const [text, setText] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)

  function search() {
    setFilters(onFirstPage({ ...filters, query: text.trim() }))
  }

  return (
    <BrowseView
      catalogue={catalogue}
      scope={EVERYTHING}
      filters={filters}
      onFiltersChange={setFilters}
      emptyTitle="Nothing is for sale yet."
      header={
        <View
          accessibilityRole="search"
          style={{ flexDirection: 'row', gap: SPACE.sm }}
        >
          <TextInput
            accessibilityLabel="Search all listings"
            placeholder="Search all listings"
            placeholderTextColor={theme.mutedForeground}
            value={text}
            onChangeText={setText}
            onSubmitEditing={search}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
            maxLength={BROWSE_LIMITS.queryMaxLength}
            style={{
              flex: 1,
              minHeight: MIN_TOUCH_TARGET,
              paddingHorizontal: SPACE.md,
              fontSize: FONT_SIZE.body,
              color: theme.foreground,
              backgroundColor: theme.card,
              borderWidth: 1,
              borderColor: theme.input,
              borderRadius: RADIUS.md,
              borderCurve: 'continuous',
            }}
          />
          <Button label="Search" onPress={search} />
        </View>
      }
    />
  )
}
