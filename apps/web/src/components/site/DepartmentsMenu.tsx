import { Link } from '@tanstack/react-router'
import type { NavVertical } from '@auctionhouse/api-client'
import { ChevronDownIcon, LayoutGridIcon } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { DepartmentIcon } from '#/components/common/DepartmentIcon'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import {
  MENU_CONTENT_CLASS,
  MENU_ITEM_CLASS,
  MENU_SEPARATOR_CLASS,
} from './menu-styles'

const MENU_ALIGN = { start: 'start', end: 'end' } as const
const TRIGGER_SIZE = { default: 'default', small: 'sm' } as const

interface DepartmentsMenuProps {
  verticals: readonly NavVertical[]
  label: string
  align?: keyof typeof MENU_ALIGN
  size?: keyof typeof TRIGGER_SIZE
  className?: string
}

export function DepartmentsMenu({
  verticals,
  label,
  align = 'start',
  size = 'default',
  className,
}: DepartmentsMenuProps) {
  if (verticals.length === 0) {
    return null
  }

  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <Button
          variant="ghost"
          size={TRIGGER_SIZE[size]}
          className={cn('group/trigger', className)}
        >
          {label}
          <ChevronDownIcon
            aria-hidden="true"
            className="text-muted-foreground transition-transform group-aria-expanded/trigger:rotate-180"
          />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={MENU_ALIGN[align]}
          sideOffset={8}
          className={cn(MENU_CONTENT_CLASS, 'w-120')}
        >
          <div className="columns-2 gap-x-1.5">
            {verticals.map((vertical) => (
              <DropdownMenu.Item key={vertical.id} asChild>
                <Link
                  to={ROUTES.category}
                  params={{ _splat: vertical.id }}
                  className={cn(MENU_ITEM_CLASS, 'break-inside-avoid')}
                >
                  <DepartmentIcon verticalId={vertical.id} />
                  {vertical.name}
                </Link>
              </DropdownMenu.Item>
            ))}
          </div>
          <DropdownMenu.Separator className={MENU_SEPARATOR_CLASS} />
          <DropdownMenu.Item asChild>
            <Link
              to={ROUTES.search}
              className={cn(MENU_ITEM_CLASS, 'font-medium')}
            >
              <LayoutGridIcon aria-hidden="true" />
              All listings
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
