import { CircleAlertIcon } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert'
import type { PhotoFailure } from '#/lib/marketplace/use-photo-uploads'

export function PhotoFailureAlert({
  failures,
}: {
  failures: readonly PhotoFailure[]
}) {
  if (failures.length === 0) {
    return null
  }
  return (
    <Alert variant="destructive">
      <CircleAlertIcon aria-hidden="true" />
      <AlertTitle>
        {failures.length === 1
          ? 'Your draft is saved, but 1 photo was not added.'
          : `Your draft is saved, but ${failures.length} photos were not added.`}
      </AlertTitle>
      <AlertDescription>
        <ul className="flex flex-col gap-1">
          {failures.map((failure, index) => (
            <li key={`${index}-${failure.name}`}>
              <span className="font-medium break-all">{failure.name}</span>:{' '}
              {failure.message}
            </li>
          ))}
        </ul>
        <p className="mt-2">
          The draft is in your listings. Open Photos on that listing to try
          again.
        </p>
      </AlertDescription>
    </Alert>
  )
}
