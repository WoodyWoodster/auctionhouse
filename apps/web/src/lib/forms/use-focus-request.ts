import { useEffect, useRef, useState } from 'react'

export function useFocusRequest<Target extends HTMLElement>() {
  const targetRef = useRef<Target>(null)
  const [isRequested, setIsRequested] = useState(false)

  useEffect(() => {
    if (isRequested) {
      targetRef.current?.focus()
      setIsRequested(false)
    }
  }, [isRequested])

  return { targetRef, requestFocus: () => setIsRequested(true) }
}
