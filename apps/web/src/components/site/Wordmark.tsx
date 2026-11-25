import { Link } from '@tanstack/react-router'
import { ROUTES, SITE } from '#/lib/site'
import { cn } from '#/lib/utils'

const LETTER_TILT = [
  '-rotate-6 -translate-y-px',
  'rotate-3 translate-y-px',
  '-rotate-2',
  'rotate-6 -translate-y-px',
  '-rotate-3 translate-y-0.5',
  'rotate-2',
] as const

const SIZE_CLASS = {
  default: 'text-[1.7rem]',
  large: 'text-4xl',
} as const

interface WordmarkProps {
  size?: keyof typeof SIZE_CLASS
}

export function Wordmark({ size = 'default' }: WordmarkProps) {
  return (
    <Link
      to={ROUTES.home}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center rounded-md font-display leading-none font-extrabold tracking-tight text-foreground lowercase',
        SIZE_CLASS[size],
      )}
    >
      <span className="sr-only">{SITE.name}</span>
      <span aria-hidden="true" className="inline-flex">
        {Array.from(SITE.name).map((letter, index) => (
          <span
            key={`${index}-${letter}`}
            className={cn(
              'inline-block',
              LETTER_TILT[index % LETTER_TILT.length],
              index === 0 && 'text-primary',
            )}
          >
            {letter}
          </span>
        ))}
      </span>
    </Link>
  )
}
