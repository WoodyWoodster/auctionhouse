import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

export const CELL_CLASS = 'border-b px-3 py-3 align-top'
export const NUMBER_CELL_CLASS = cn(CELL_CLASS, 'text-right tabular-nums')
export const SECONDARY_TEXT_CLASS = 'type-small text-muted-foreground'
export const QUOTE_CLASS =
  'max-w-prose border-l-2 border-border-strong pl-3 break-words whitespace-pre-wrap'

interface Column {
  label: string
  isNumber?: boolean
}

interface AdminTableProps {
  caption: string
  columns: readonly Column[]
  className?: string
  children: ReactNode
}

export function AdminTable({
  caption,
  columns,
  className,
  children,
}: AdminTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table
        className={cn(
          'w-full border-collapse type-ui [&_tbody>tr:last-child>*]:border-b-0',
          className,
        )}
      >
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b bg-surface text-left text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn(
                  'px-3 py-2 type-caption whitespace-nowrap',
                  column.isNumber === true && 'text-right',
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

interface ExpansionRowProps {
  columnCount: number
  children: ReactNode
}

export function ExpansionRow({ columnCount, children }: ExpansionRowProps) {
  return (
    <tr>
      <td colSpan={columnCount} className="border-b bg-surface px-3 py-4">
        {children}
      </td>
    </tr>
  )
}
