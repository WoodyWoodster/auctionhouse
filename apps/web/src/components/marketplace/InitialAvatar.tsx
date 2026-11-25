import { cn } from '#/lib/utils'

const SIZE_CLASS = {
  default: 'size-11 text-lg',
  large: 'size-16 text-3xl sm:size-20 sm:text-4xl',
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
        'flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-display font-bold text-primary',
        SIZE_CLASS[size],
      )}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
