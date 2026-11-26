import {
  BROWSE_LIMITS,
  type BrowseFilters,
  type Catalogue,
  NO_FILTERS,
  onFirstPage,
} from '@auctionhouse/api-client'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { SearchField } from '@/components/ui/search-field'
import { SPACE } from '@/theme/tokens'
import { carriedSearch } from './browse-facets'
import type { BrowseScope } from './browse-query'
import { BrowseView } from './browse-view'
import { ResultsHeading } from './results-heading'

const EVERYTHING: BrowseScope = {}
const SEARCH_LABEL = 'Search all listings'
const SEARCH_PROMPT = 'Search for anything'

export function SearchScreen({ catalogue }: { catalogue: Catalogue }) {
  const router = useRouter()
  const [text, setText] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)

  function search() {
    setFilters(onFirstPage({ ...filters, query: text.trim() }))
  }

  function openDepartment(verticalId: string, carried: BrowseFilters) {
    router.push({
      pathname: '/browse/[verticalId]',
      params: { verticalId, ...carriedSearch(carried) },
    })
  }

  return (
    <BrowseView
      catalogue={catalogue}
      scope={EVERYTHING}
      filters={filters}
      onFiltersChange={setFilters}
      onDepartment={openDepartment}
      emptyTitle="No listings yet"
      header={
        <View style={{ gap: SPACE.lg }}>
          <View accessibilityRole="search" style={{ flexDirection: 'row' }}>
            <SearchField
              label={SEARCH_LABEL}
              placeholder={SEARCH_PROMPT}
              value={text}
              onChangeText={setText}
              onSubmitEditing={search}
              maxLength={BROWSE_LIMITS.queryMaxLength}
            />
          </View>
          <ResultsHeading query={filters.query} />
        </View>
      }
    />
  )
}
