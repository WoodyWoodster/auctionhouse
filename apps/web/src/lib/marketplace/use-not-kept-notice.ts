import { useEffect, useState } from 'react'
import { describeNotKept, takeNotKeptCount } from './guest-cart-merge'

export function useNotKeptNotice(): string | null {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const taken = takeNotKeptCount()
    if (taken > 0) {
      setCount(taken)
    }
  }, [])

  return count === 0 ? null : describeNotKept(count)
}
