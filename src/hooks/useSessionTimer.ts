import { useEffect, useRef, useState } from 'react'
import type { Session } from '../data/sessions'

// Counts down to the end of a session that has a time limit.
// remainingMs is null when the session has no limit (or there is no session).
// onExpire runs once, when the time runs out.
export function useSessionTimer(session: Session | null, onExpire?: () => void) {
  const [now, setNow] = useState(() => Date.now())
  const callback = useRef(onExpire)

  useEffect(() => {
    callback.current = onExpire
  })

  const end =
    session?.durationMin && session.startedAt
      ? session.startedAt + session.durationMin * 60 * 1000
      : null

  useEffect(() => {
    if (end === null) return
    let fired = false
    const timer = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= end && !fired) {
        fired = true
        callback.current?.()
        window.clearInterval(timer)
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [end])

  return { remainingMs: end === null ? null : Math.max(0, end - now) }
}