import type { OrderLine } from '@auctionhouse/api-client'
import {
  itemCountLabel,
  packageCountLabel,
} from '#/components/cart/count-label'

export function itemCount(lines: readonly OrderLine[]): number {
  return lines.reduce((total, line) => total + line.quantity, 0)
}

export function orderContentsLabel(
  lines: readonly OrderLine[],
  packageCount: number,
): string {
  const items = itemCountLabel(itemCount(lines))
  return packageCount > 1
    ? `${items} in ${packageCountLabel(packageCount)}`
    : items
}
