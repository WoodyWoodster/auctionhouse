import { type RefObject, useEffect, useState } from 'react'

const HALF_VISIBLE = 0.5

export function useIsOnScreen(target: RefObject<Element | null>): boolean {
  const [isOnScreen, setIsOnScreen] = useState(true)

  useEffect(() => {
    const element = target.current
    if (element === null) {
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsOnScreen(
          entries.some((entry) => entry.intersectionRatio >= HALF_VISIBLE),
        )
      },
      { threshold: HALF_VISIBLE },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [target])

  return isOnScreen
}
