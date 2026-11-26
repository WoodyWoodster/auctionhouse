import type { Vertical } from '@auctionhouse/api-client'
import { LinkChip } from './link-chip'
import { ScrollRow } from './scroll-row'

export function DepartmentChips({ verticals }: { verticals: readonly Vertical[] }) {
  if (verticals.length === 0) {
    return null
  }
  return (
    <ScrollRow accessibilityLabel="Departments">
      {verticals.map((vertical) => (
        <LinkChip
          key={vertical.id}
          label={vertical.name}
          href={{
            pathname: '/browse/[verticalId]',
            params: { verticalId: vertical.id },
          }}
        />
      ))}
    </ScrollRow>
  )
}
