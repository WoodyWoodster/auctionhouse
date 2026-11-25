import { useState } from 'react'
import { useFocusRequest } from './use-focus-request'

export function useAnnouncement<Target extends HTMLElement>() {
  const { targetRef, requestFocus } = useFocusRequest<Target>()
  const [message, setMessage] = useState<string | null>(null)

  function announce(next: string) {
    setMessage(next)
    requestFocus()
  }

  return { message, targetRef, announce }
}
