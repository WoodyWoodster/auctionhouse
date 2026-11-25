import { useNavigate } from '@tanstack/react-router'
import { SearchIcon } from 'lucide-react'
import { type FormEvent, useId } from 'react'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  BROWSE_LIMITS,
  BROWSE_PARAM,
  queryOnly,
} from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'

const VARIANT = {
  header: {
    icon: 'left-3.5 size-4',
    input:
      'h-11 rounded-full border-border-strong bg-muted pr-24 pl-10 text-base focus-visible:bg-card md:text-[0.9375rem]',
    button: 'right-1 h-9 rounded-full px-4',
    buttonVariant: 'outline',
  },
  hero: {
    icon: 'left-5 size-5',
    input:
      'h-14 rounded-full border-border-strong bg-card pr-32 pl-13 text-base shadow-card sm:h-16 sm:text-lg md:text-lg',
    button: 'right-2 h-10 rounded-full px-5 text-base sm:h-12 sm:px-7',
    buttonVariant: 'default',
  },
} as const

interface SearchFormProps {
  variant: keyof typeof VARIANT
  label: string
  placeholder: string
  className?: string
}

export function SearchForm({
  variant,
  label,
  placeholder,
  className,
}: SearchFormProps) {
  const id = useId()
  const navigate = useNavigate()
  const style = VARIANT[variant]

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get(BROWSE_PARAM.query)
    void navigate({
      to: ROUTES.search,
      search: queryOnly(typeof query === 'string' ? query : ''),
    })
  }

  return (
    <form
      role="search"
      method="get"
      action={ROUTES.search}
      onSubmit={submit}
      className={cn('relative flex items-center', className)}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <SearchIcon
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute text-muted-foreground',
          style.icon,
        )}
      />
      <Input
        id={id}
        name={BROWSE_PARAM.query}
        type="search"
        autoComplete="off"
        placeholder={placeholder}
        maxLength={BROWSE_LIMITS.queryMaxLength}
        className={cn('min-w-0 flex-1', style.input)}
      />
      <Button
        type="submit"
        variant={style.buttonVariant}
        size="lg"
        className={cn('absolute', style.button)}
      >
        Search
      </Button>
    </form>
  )
}
