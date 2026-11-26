import { useState } from 'react'

const COLLAPSED_COUNT = 6
const MIN_HIDDEN = 3

export function useExpandable<Item>(
  items: readonly Item[],
  isPinned: (item: Item) => boolean,
) {
  const [isExpanded, setIsExpanded] = useState(false)
  const isCollapsible = items.length >= COLLAPSED_COUNT + MIN_HIDDEN
  const visible =
    !isCollapsible || isExpanded
      ? items
      : items.filter((item, index) => index < COLLAPSED_COUNT || isPinned(item))

  return {
    visible,
    isCollapsible,
    isExpanded,
    toggle: () => setIsExpanded((current) => !current),
  }
}
