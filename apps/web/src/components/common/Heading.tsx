import type { ComponentProps } from 'react'
import { cn } from '#/lib/utils'

const HEADING_SIZE_CLASS = {
  display: 'type-display text-balance',
  xl: 'type-title-xl text-balance',
  lg: 'type-title-lg text-balance',
  md: 'type-title-md',
  sm: 'type-title-sm',
} as const

const HEADING_LEVEL = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
} as const

type HeadingProps = ComponentProps<'h2'> & {
  level: keyof typeof HEADING_LEVEL
  size: keyof typeof HEADING_SIZE_CLASS
}

export function Heading({ level, size, className, ...props }: HeadingProps) {
  const Element = HEADING_LEVEL[level]
  return (
    <Element className={cn(HEADING_SIZE_CLASS[size], className)} {...props} />
  )
}
