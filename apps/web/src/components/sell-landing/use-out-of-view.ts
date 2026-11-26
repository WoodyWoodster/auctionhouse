import { useEffect, useState } from 'react'

export function useOutOfView(elementIds: readonly string[]): boolean {
  const [isOutOfView, setIsOutOfView] = useState(false)
  const key = elementIds.join(' ')

  useEffect(() => {
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visible.add(entry.target)
        } else {
          visible.delete(entry.target)
        }
      }
      setIsOutOfView(visible.size === 0)
    })
    for (const id of key.split(' ')) {
      const element = document.getElementById(id)
      if (element !== null) {
        observer.observe(element)
      }
    }
    return () => observer.disconnect()
  }, [key])

  return isOutOfView
}
