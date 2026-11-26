import { CircleAlertIcon } from 'lucide-react'
import { Alert, AlertDescription } from '#/components/ui/alert'

export function FormAlert({ message }: { message: string | null }) {
  if (message === null) {
    return null
  }
  return (
    <Alert variant="destructive">
      <CircleAlertIcon aria-hidden="true" />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
