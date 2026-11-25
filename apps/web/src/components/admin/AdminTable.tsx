import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'

export const CELL_CLASS = 'border-b px-3 py-2 align-top'
export const NUMBER_CELL_CLASS = cn(CELL_CLASS, 'text-right tabular-nums')

interface Column {
  label: string
  isNumber?: boolean
}

interface AdminTableProps {
  caption: string
  columns: readonly Column[]
  children: ReactNode
}

export function AdminTable({ caption, columns, children }: AdminTableProps) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted/60 text-left">
          <tr>
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                className={cn(
                  'px-3 py-2 font-medium whitespace-nowrap',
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
