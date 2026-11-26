import { cn } from '#/lib/utils'

const SIZE_CLASS = {
  small: 'size-8 text-sm',
  default: 'size-10 text-base',
  large: 'size-14 text-xl sm:size-16 sm:text-2xl',
} as const

interface InitialAvatarProps {
  name: string
  size?: keyof typeof SIZE_CLASS
}

export function InitialAvatar({ name, size = 'default' }: InitialAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground',
        SIZE_CLASS[size],
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
