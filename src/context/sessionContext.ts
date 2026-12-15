import { createContext, useContext } from 'react'
import type { Session, SessionLogEntry } from '../data/sessions'

export type SessionContextValue = {
  session: Session | null
  sessionLog: SessionLogEntry[]
  startSession: (name: string, type: Session['type'], durationMin?: number) => void
  endSession: () => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext)
  if (!value) {
    throw new Error('useSession must be used inside SessionProvider')
  }
  return value
}

