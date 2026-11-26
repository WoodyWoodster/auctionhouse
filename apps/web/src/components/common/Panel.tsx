import type { HTMLAttributes } from 'react'
import { PANEL_CLASS, PANEL_PADDING_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

const PANEL_ELEMENT = {
  div: 'div',
  section: 'section',
  article: 'article',
  aside: 'aside',
  li: 'li',
} as const

type PanelElement = keyof typeof PANEL_ELEMENT

type PanelProps = HTMLAttributes<HTMLElement> & {
  as?: PanelElement
  padded?: boolean
}

export function Panel({
  as = PANEL_ELEMENT.div,
  padded = true,
  className,
  ...props
}: PanelProps) {
  const Element = PANEL_ELEMENT[as]
  return (
    <Element
      className={cn(PANEL_CLASS, padded && PANEL_PADDING_CLASS, className)}
      {...props}
    />
  )
}
