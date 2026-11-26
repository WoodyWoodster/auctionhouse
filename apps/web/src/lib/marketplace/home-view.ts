import type { GradedListing, NavVertical } from '@auctionhouse/api-client'

const JUST_LISTED_COUNT = 10
const SHELF_SIZE = 5
const SHELF_MIN_LISTINGS = 8

export interface HomeShelf {
  vertical: NavVertical
  listings: GradedListing[]
}

export interface HomeView {
  departments: NavVertical[]
  justListed: GradedListing[]
  shelves: HomeShelf[]
}

function countByVertical(
  listings: readonly GradedListing[],
): ReadonlyMap<string, number> {
  const counts = new Map<string, number>()
  for (const listing of listings) {
    counts.set(listing.verticalId, (counts.get(listing.verticalId) ?? 0) + 1)
  }
  return counts
}

export function composeHomeView(
  verticals: readonly NavVertical[],
  newest: readonly GradedListing[],
): HomeView {
  const counts = countByVertical(newest)
  const liveIn = (verticalId: string) => counts.get(verticalId) ?? 0
  const departments = verticals
    .map(({ id, name }) => ({ id, name }))
    .sort((a, b) => liveIn(b.id) - liveIn(a.id))
  const notYetShown = newest.slice(JUST_LISTED_COUNT)

  return {
    departments,
    justListed: newest.slice(0, JUST_LISTED_COUNT),
    shelves: departments.flatMap((vertical) => {
      const listings = notYetShown
        .filter((listing) => listing.verticalId === vertical.id)
        .slice(0, SHELF_SIZE)
      return liveIn(vertical.id) >= SHELF_MIN_LISTINGS &&
        listings.length === SHELF_SIZE
        ? [{ vertical, listings }]
        : []
    }),
  }
}
