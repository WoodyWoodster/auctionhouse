import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import { ROUTES } from '#/lib/site'

export function ListingsEmptyState({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center sm:gap-12">
      <div
        aria-hidden="true"
        className="lot-tag relative ml-1 flex h-28 w-64 shrink-0 -rotate-3 items-center bg-tag pr-6 pl-14 text-tag-foreground"
      >
        <span className="absolute top-1/2 left-6 size-3 -translate-y-1/2 rounded-full bg-background" />
        <span className="font-display text-xl leading-tight font-bold">
          Nothing listed yet
        </span>
      </div>
      <div className="max-w-md">
        <p className="text-lg">
          Listings are coming. Sellers cannot post items yet, so there is
          nothing to browse or buy today.
        </p>
        {isSignedIn ? (
          <p className="mt-3 text-muted-foreground">
            You are signed in, and your account will be ready when they
            arrive.
          </p>
        ) : (
          <Button asChild size="lg" className="mt-5 h-11 px-4">
            <Link to={ROUTES.signUp}>Create account</Link>
          </Button>
        )}
      </div>
    </div>
  )
}
