import { type ComponentRef, useCallback, useRef, useState } from 'react'
import type { View } from 'react-native'

export type ViewRef = ComponentRef<typeof View>

export function useOnScreen() {
  const frameRef = useRef<ViewRef>(null)
  const targetRef = useRef<ViewRef>(null)
  const [isOnScreen, setIsOnScreen] = useState(true)

  const check = useCallback(() => {
    const frame = frameRef.current
    const target = targetRef.current
    if (frame === null || target === null) {
      return
    }
    frame.measureInWindow((_frameX, frameTop, _frameWidth, frameHeight) => {
      target.measureInWindow((_x, top, _width, height) => {
        if (frameHeight === 0 || height === 0) {
          return
        }
        setIsOnScreen(top + height > frameTop && top < frameTop + frameHeight)
      })
    })
  }, [])

  return { frameRef, targetRef, isOnScreen, check }
}
