import type { OrderLine } from '#/lib/marketplace/types'

export function LineItems({ lines }: { lines: readonly OrderLine[] }) {
  return (
    <ul className="font-display text-lg leading-snug font-bold">
      {lines.map((line) => (
        <li key={line.id}>
          {line.title}
          {line.quantity > 1 ? ` × ${line.quantity}` : null}
        </li>
      ))}
    </ul>
  )
}
