import type { ReactNode } from 'react'

export interface Fact {
  term: string
  detail: ReactNode
}

interface FactRowsProps {
  facts: readonly Fact[]
  label?: string
}

export function FactRows({ facts, label }: FactRowsProps) {
  return (
    <dl aria-label={label} className="border-b">
      {facts.map((fact) => (
        <div
          key={fact.term}
          className="grid gap-x-8 gap-y-1 border-t py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
        >
          <dt className="font-medium">{fact.term}</dt>
          <dd className="text-muted-foreground">{fact.detail}</dd>
        </div>
      ))}
    </dl>
  )
}
