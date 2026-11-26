import { useMatchRoute, useNavigate, useSearch } from '@tanstack/react-router'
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

const SEARCH_LABEL = 'Search all listings'
const SEARCH_PLACEHOLDER = 'Search for anything'

function useCurrentQuery(): string {
  const matchRoute = useMatchRoute()
  const query = useSearch({
    strict: false,
    select: (search) => search[BROWSE_PARAM.query],
  })
  return matchRoute({ to: ROUTES.search }) !== false && typeof query === 'string'
    ? query
    : ''
}

export function SearchForm({ className }: { className?: string }) {
  const id = useId()
  const navigate = useNavigate()
  const currentQuery = useCurrentQuery()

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
      className={cn('flex items-stretch', className)}
    >
      <label htmlFor={id} className="sr-only">
        {SEARCH_LABEL}
      </label>
      <Input
        key={currentQuery}
        id={id}
        name={BROWSE_PARAM.query}
        type="search"
        autoComplete="off"
        enterKeyHint="search"
        defaultValue={currentQuery}
        placeholder={SEARCH_PLACEHOLDER}
        maxLength={BROWSE_LIMITS.queryMaxLength}
        className="min-w-0 flex-1 rounded-r-none border-r-0 focus-visible:z-10"
      />
      <Button type="submit" className="h-11 w-12 rounded-l-none px-0">
        <SearchIcon aria-hidden="true" className="size-5" />
        <span className="sr-only">Search</span>
      </Button>
    </form>
  )
}
