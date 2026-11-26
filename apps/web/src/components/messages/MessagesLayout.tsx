import type { ReactNode } from 'react'
import { cn } from '#/lib/utils'
import { useTopOffset } from './use-top-offset'

export const MESSAGES_PANE = { list: 'list', thread: 'thread' } as const
type MessagesPane = (typeof MESSAGES_PANE)[keyof typeof MESSAGES_PANE]

const PANE_CLASS = 'min-h-0 min-w-0 flex-col lg:flex'
const THREAD_HEIGHT_CLASS =
  'h-[calc(100dvh-var(--messages-top,7.5rem))] min-h-96 md:h-[calc(100dvh-var(--messages-top,3.5rem))] lg:h-auto lg:min-h-0'
const FRAME_HEIGHT_CLASS =
  'lg:h-[calc(100dvh-var(--messages-top,4rem)-4rem)] lg:min-h-120'

interface MessagesLayoutProps {
  mobilePane: MessagesPane
  list: ReactNode
  children: ReactNode
}

export function MessagesLayout({
  mobilePane,
  list,
  children,
}: MessagesLayoutProps) {
  const mainRef = useTopOffset<HTMLElement>()

  return (
    <main
      ref={mainRef}
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:px-8 lg:py-8"
    >
      <div
        className={cn(
          'flex flex-1 flex-col lg:grid lg:flex-none lg:grid-cols-[20rem_minmax(0,1fr)] lg:overflow-hidden lg:rounded-lg lg:border',
          FRAME_HEIGHT_CLASS,
        )}
      >
        <div
          className={cn(
            PANE_CLASS,
            'lg:border-r',
            mobilePane === MESSAGES_PANE.list ? 'flex' : 'hidden',
          )}
        >
          {list}
        </div>
        <div
          className={cn(
            PANE_CLASS,
            mobilePane === MESSAGES_PANE.thread
              ? cn('flex', THREAD_HEIGHT_CLASS)
              : 'hidden',
          )}
        >
          {children}
        </div>
      </div>
    </main>
  )
}
