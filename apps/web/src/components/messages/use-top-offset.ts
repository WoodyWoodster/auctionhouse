import { useLayoutEffect, useRef } from 'react'

export const TOP_OFFSET_PROPERTY = '--messages-top'

export function useTopOffset<Target extends HTMLElement>() {
  const targetRef = useRef<Target>(null)

  useLayoutEffect(() => {
    const target = targetRef.current
    if (target === null) {
      return
    }
    function measure(element: Target) {
      const top = element.getBoundingClientRect().top + window.scrollY
      element.style.setProperty(TOP_OFFSET_PROPERTY, `${Math.round(top)}px`)
    }
    measure(target)
    const observer = new ResizeObserver(() => measure(target))
    observer.observe(document.body)
    return () => observer.disconnect()
  }, [])

  return targetRef
}
