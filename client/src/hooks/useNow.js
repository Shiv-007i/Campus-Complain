import { useEffect, useState } from 'react'
import { MINUTE_MS } from '@/domain/constants.js'

/** The current time, moving on every minute, so "Due in 2 h" stays true on a page left open. */
export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), MINUTE_MS)
    return () => clearInterval(timer)
  }, [])
  return now
}
