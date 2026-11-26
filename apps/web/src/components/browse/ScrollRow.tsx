import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

const SCROLL_FRACTION = 0.8
const EDGE_TOLERANCE = 1
const DIRECTION = { back: -1, forward: 1 } as const
type Direction = (typeof DIRECTION)[keyof typeof DIRECTION]

interface Overflow {
  start: boolean
  end: boolean
}

const NO_OVERFLOW: Overflow = { start: false, end: false }

const EDGE_CLASS =
  'pointer-events-none absolute inset-y-0 hidden items-center pointer-fine:flex'

function useOverflow() {
  const listRef = useRef<HTMLUListElement>(null)
  const [overflow, setOverflow] = useState(NO_OVERFLOW)

  useEffect(() => {
    const list = listRef.current
    if (list === null) {
      return
    }
    function measure(row: HTMLUListElement) {
      const start = row.scrollLeft > EDGE_TOLERANCE
      const end =
        row.scrollLeft + row.clientWidth < row.scrollWidth - EDGE_TOLERANCE
      setOverflow((current) =>
        current.start === start && current.end === end
          ? current
          : { start, end },
      )
    }
    const update = () => measure(list)
    update()
    list.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(list)
    return () => {
      list.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  function scroll(direction: Direction) {
    const list = listRef.current
    list?.scrollBy({
      left: direction * list.clientWidth * SCROLL_FRACTION,
      behavior: 'smooth',
    })
  }

  return { listRef, overflow, scroll }
}

export function ScrollRow({ children }: { children: ReactNode }) {
  const { listRef, overflow, scroll } = useOverflow()

  return (
    <div className="relative">
      <ul
        ref={listRef}
        className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:-mx-1 lg:px-1"
      >
        {children}
      </ul>
      {overflow.start ? (
        <div
          aria-hidden="true"
          className={cn(
            EDGE_CLASS,
            '-left-1 bg-linear-to-r from-background from-60% to-transparent pr-10 pl-1',
          )}
        >
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            tabIndex={-1}
            onClick={() => scroll(DIRECTION.back)}
            className="pointer-events-auto"
          >
            <ChevronLeftIcon strokeWidth={1.5} />
          </Button>
        </div>
      ) : null}
      {overflow.end ? (
        <div
          aria-hidden="true"
          className={cn(
            EDGE_CLASS,
            '-right-1 bg-linear-to-l from-background from-60% to-transparent pr-1 pl-10',
          )}
        >
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            tabIndex={-1}
            onClick={() => scroll(DIRECTION.forward)}
            className="pointer-events-auto"
          >
            <ChevronRightIcon strokeWidth={1.5} />
          </Button>
        </div>
      ) : null}
    </div>
  )
}
