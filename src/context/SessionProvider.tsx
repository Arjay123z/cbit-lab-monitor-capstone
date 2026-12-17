import { useMemo,} from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import type { Session, SessionLogEntry } from '../data/sessions'
import { initialSessionLog } from '../data/sessions'
import { findInstructor } from '../data/instructor'
import { getSessionId } from '../services/sessions'
import { SessionContext } from './sessionContext'
import { useLab } from './labContext'
import { usePersistentState } from '../hooks/usePersistentState'

export function SessionProvider({ children }: { children: ReactNode }) {
    const [sessionsByInstructor, setSessionsByInstructor] = usePersistentState<
        Record<string, Session | null>
    >('sessions', {})
    const { selectedClass } = useLab()
    const [sessionLog, setSessionLog] = usePersistentState<SessionLogEntry[]>(
        'session-log',
        initialSessionLog,
    )

    // Re-read the signed-in instructor when the route changes (login / sign out).
    const { pathname } = useLocation()
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const instructorId = useMemo(() => getSessionId(), [pathname])
        const session = instructorId
        ? sessionsByInstructor[instructorId] ?? null
        : Object.values(sessionsByInstructor).find((s) => s !== null) ?? null

    function startSession(name: string, type: Session['type'], durationMin?: number) {
        if (!instructorId) return

        const instructorName = findInstructor(instructorId)?.fullName ?? 'Unknown instructor'
        const t = Date.now()
        setSessionLog((previous) => [
            ...previous,
            {
                id: `SES-${t}`,
                name,
                type,
                className: selectedClass?.name ?? 'No class selected',
                startedAt: t,
                endedAt: null,
            },
        ])
        setSessionsByInstructor((previous) => ({
            ...previous,
            [instructorId]: {
                id: `SES-${t}`,
                name,
                type,
                status: 'Running',
                className: selectedClass?.name ?? 'No class selected',
                startedBy: instructorName,
                instructorId,
                startedAt: t,
                durationMin,
            },
        }))
    }

    function endSession() {
        if (!instructorId) return
        if (session) {
            setSessionLog((previous) =>
                previous.map((e) => (e.id === session.id ? { ...e, endedAt: Date.now() } : e)),
            )
        }
        setSessionsByInstructor((previous) => ({ ...previous, [instructorId]: null }))
    }

    return (
        <SessionContext.Provider value={{ session, sessionLog, startSession, endSession }}>
            {children}
        </SessionContext.Provider>
    )
}
