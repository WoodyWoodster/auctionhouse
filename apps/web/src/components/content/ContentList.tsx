import type { ReactNode } from 'react'
import { Heading } from '#/components/common/Heading'
import { cn } from '#/lib/utils'

const LIST_CLASS = 'space-y-2 pl-5 marker:text-subtle'

export function ContentList({ children }: { children: ReactNode }) {
  return <ul className={cn('list-disc', LIST_CLASS)}>{children}</ul>
}

export function ContentSteps({ children }: { children: ReactNode }) {
  return <ol className={cn('list-decimal', LIST_CLASS)}>{children}</ol>
}

export function ContentSubheading({ children }: { children: ReactNode }) {
  return (
    <Heading level={3} size="sm" className="mt-2">
      {children}
    </Heading>
  )
}

export function ContentAside({ children }: { children: ReactNode }) {
  return <p className="text-muted-foreground">{children}</p>
}
