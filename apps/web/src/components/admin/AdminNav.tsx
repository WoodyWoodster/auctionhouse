import {
  ADMIN_SECTION_LABEL,
  ADMIN_SECTION_ORDER,
  type AdminCounts,
} from './admin-sections'
import { SectionCount } from './SectionCount'

export function AdminNav({ counts }: { counts: AdminCounts }) {
  return (
    <nav
      aria-label="Admin sections"
      className="-mx-4 overflow-x-auto border-b px-4 sm:-mx-6 sm:px-6 lg:sticky lg:top-24 lg:mx-0 lg:self-start lg:overflow-visible lg:border-b-0 lg:px-0"
    >
      <ul className="flex gap-1 pb-3 lg:flex-col lg:pb-0">
        {ADMIN_SECTION_ORDER.map((id) => {
          const count = counts[id]
          return (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                className="flex h-8 items-center justify-between gap-2 rounded-md px-3 font-medium whitespace-nowrap transition-colors hover:bg-accent lg:-mx-3"
              >
                {ADMIN_SECTION_LABEL[id]}
                {count === null ? null : <SectionCount count={count} />}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
