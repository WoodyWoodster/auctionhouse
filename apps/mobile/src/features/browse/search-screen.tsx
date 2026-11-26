import {
  BROWSE_LIMITS,
  type Catalogue,
  NO_FILTERS,
  onFirstPage,
} from '@auctionhouse/api-client'
import { useState } from 'react'
import { View } from 'react-native'
import { Button, BUTTON_SIZE } from '@/components/ui/button'
import { SearchField } from '@/components/ui/search-field'
import { SPACE } from '@/theme/tokens'
import type { BrowseScope } from './browse-query'
import { BrowseView } from './browse-view'

const EVERYTHING: BrowseScope = {}
const SEARCH_LABEL = 'Search all listings'
const SEARCH_PROMPT = 'Search pedals, jackets, mugs'

export function SearchScreen({ catalogue }: { catalogue: Catalogue }) {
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
          <SearchField
            label={SEARCH_LABEL}
            placeholder={SEARCH_PROMPT}
            value={text}
            onChangeText={setText}
            onSubmitEditing={search}
            maxLength={BROWSE_LIMITS.queryMaxLength}
          />
          <Button label="Search" size={BUTTON_SIZE.lg} onPress={search} />
        </View>
      }
    />
  )
}
