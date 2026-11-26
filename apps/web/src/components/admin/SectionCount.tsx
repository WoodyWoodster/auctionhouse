import { Badge } from '#/components/ui/badge'

interface SectionCountProps {
  count: number
  note?: string
}

export function SectionCount({ count, note }: SectionCountProps) {
  return (
    <Badge variant={count > 0 ? 'solid' : 'outline'} className="tabular-nums">
      {count}
      {note === undefined ? null : ` ${note}`}
    </Badge>
  )
}
