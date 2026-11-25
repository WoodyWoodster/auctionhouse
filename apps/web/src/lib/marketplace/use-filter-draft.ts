import { useState } from 'react'
import {
  type BrowseFilters,
  onFirstPage,
  toBrowseSearch,
} from '@auctionhouse/api-client'

export function useFilterDraft(
  applied: BrowseFilters,
  onApply: (filters: BrowseFilters) => void,
) {
  const appliedKey = JSON.stringify(toBrowseSearch(applied))
  const [draft, setDraft] = useState(applied)
  const [syncedKey, setSyncedKey] = useState(appliedKey)

  if (syncedKey !== appliedKey) {
    setSyncedKey(appliedKey)
    setDraft(applied)
  }

  function apply(next: BrowseFilters) {
    const firstPage = onFirstPage(next)
    setDraft(firstPage)
    onApply(firstPage)
  }

  return { draft, edit: setDraft, apply }
}
