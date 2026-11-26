import { XIcon } from 'lucide-react'
import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

const OVERLAY_CLASS =
  'fixed inset-0 z-50 bg-[rgb(var(--shadow-color)/0.48)] transition-opacity duration-200 starting:opacity-0'

const CONTENT_CLASS =
  'fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-xl bg-raised text-foreground shadow-dialog transition-transform duration-200 ease-out starting:translate-y-full motion-reduce:transition-none'

const COMPACT_CLASS =
  'max-h-[90dvh] sm:bottom-6 sm:mx-auto sm:max-w-sm sm:rounded-xl'

const TALL_CLASS =
  'h-[90dvh] sm:inset-y-0 sm:right-0 sm:left-auto sm:h-auto sm:w-96 sm:rounded-none sm:rounded-l-xl sm:starting:translate-x-full sm:starting:translate-y-0'

interface BottomSheetProps {
  title: string
  trigger: ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  footer?: ReactNode
  tall?: boolean
}

export function BottomSheet({
  title,
  trigger,
  open,
  onOpenChange,
  children,
  footer,
  tall = false,
}: BottomSheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={OVERLAY_CLASS} />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(CONTENT_CLASS, tall ? TALL_CLASS : COMPACT_CLASS)}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b pr-2 pl-4">
            <Dialog.Title className="type-title-sm">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon">
                <XIcon aria-hidden="true" strokeWidth={1.5} />
                <span className="sr-only">Close</span>
              </Button>
            </Dialog.Close>
          </div>
          <div
            className={cn(
              'min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4',
              footer === undefined
                ? 'pb-[max(1rem,env(safe-area-inset-bottom))]'
                : 'pb-4',
            )}
          >
            {children}
          </div>
          {footer === undefined ? null : (
            <div className="shrink-0 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
