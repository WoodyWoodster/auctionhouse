import type { ReactNode } from 'react'
import { Heading } from '#/components/common/Heading'
import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

export const SECTION_LAYOUT = { split: 'split', stacked: 'stacked' } as const
type SectionLayout = (typeof SECTION_LAYOUT)[keyof typeof SECTION_LAYOUT]

const LAYOUT_CLASS: Record<SectionLayout, string> = {
  [SECTION_LAYOUT.split]:
    'grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
  [SECTION_LAYOUT.stacked]: 'flex flex-col gap-6 sm:gap-8',
}

interface LandingSectionProps {
  id?: string
  headingId: string
  title: string
  lede?: ReactNode
  layout?: SectionLayout
  onSurface?: boolean
  children: ReactNode
}

export function LandingSection({
  id,
  headingId,
  title,
  lede,
  layout = SECTION_LAYOUT.split,
  onSurface = false,
  children,
}: LandingSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn('border-t', onSurface && 'bg-surface')}
    >
      <div className={cn(CONTAINER_CLASS, 'py-12 sm:py-16', LAYOUT_CLASS[layout])}>
        <div className="max-w-md">
          <Heading id={headingId} level={2} size="lg">
            {title}
          </Heading>
          {lede === undefined ? null : (
            <p className="mt-3 text-muted-foreground">{lede}</p>
          )}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}
