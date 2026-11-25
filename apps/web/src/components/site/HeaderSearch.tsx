import { useNavigate } from '@tanstack/react-router'
import { type FormEvent, useId } from 'react'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  BROWSE_LIMITS,
  BROWSE_PARAM,
  queryOnly,
} from '#/lib/marketplace/browse'
import { ROUTES } from '#/lib/site'

export function HeaderSearch() {
  const id = useId()
  const navigate = useNavigate()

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
      className="order-last flex w-full items-center gap-2 sm:order-none sm:w-auto sm:min-w-0 sm:flex-1"
    >
      <label htmlFor={id} className="sr-only">
        Search all listings
      </label>
      <Input
        id={id}
        name={BROWSE_PARAM.query}
        type="search"
        autoComplete="off"
        placeholder="Search all listings"
        maxLength={BROWSE_LIMITS.queryMaxLength}
        className="h-10 min-w-0 flex-1 bg-card px-3 sm:max-w-sm"
      />
      <Button type="submit" variant="outline" size="lg" className="h-10 px-4">
        Search
      </Button>
    </form>
  )
}
