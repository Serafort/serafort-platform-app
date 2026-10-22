import { useEffect, useState } from 'react'
import { remainingMs } from '../time'

/** Milliseconds until `expiresAt`, re-read every `tickMs`. Zero without a date or once it has passed. */
export function useRemainingMs(expiresAt: string | null | undefined, tickMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!expiresAt) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), tickMs)
    return () => clearInterval(timer)
  }, [expiresAt, tickMs])

  return expiresAt ? remainingMs(expiresAt, now) : 0
}
