function countLabel(count: number, singular: string, plural: string): string {
  return count === 1 ? `1 ${singular}` : `${count} ${plural}`
}

export function itemCountLabel(count: number): string {
  return countLabel(count, 'item', 'items')
}

export function sellerCountLabel(count: number): string {
  return countLabel(count, 'seller', 'sellers')
}

export function packageCountLabel(count: number): string {
  return countLabel(count, 'package', 'packages')
}
