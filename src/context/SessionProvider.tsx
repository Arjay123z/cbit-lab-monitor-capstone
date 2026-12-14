import { useMemo,} from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import type { Session } from '../data/sessions'
import { findInstructor } from '../data/instructor'
import { getSessionId } from '../services/sessions'
import { SessionContext } from './sessionContext'
import { useLab } from './labContext'
import { useInputLock } from './inputLockContext'
import { usePersistentState } from '../hooks/usePersistentState'

export function SessionProvider({ children }: { children: ReactNode }) {
    const { setInputLocked } = useInputLock()
    const [sessionsByInstructor, setSessionsByInstructor] = usePersistentState<
        Record<string, Session | null>
    >('sessions', {})
    const { selectedClass } = useLab()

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
        setInputLocked(false)        
        setSessionsByInstructor((previous) => ({
            ...previous,
            [instructorId]: {
                id: `SES-${Date.now()}`,
                name,
                type,
                status: 'Running',
                className: selectedClass?.name ?? 'No class selected',
                startedBy: instructorName,
                instructorId,
                startedAt: Date.now(),
                durationMin,
            },
        }))
    }

    function endSession() {
        if (!instructorId) return
        // When an examination ends, the students' keyboard and mouse are locked.
        if (session?.type === 'Laboratory Examination') setInputLocked(true)
        setSessionsByInstructor((previous) => ({ ...previous, [instructorId]: null }))
    }

    return (
        <SessionContext.Provider value={{ session, startSession, endSession }}>
            {children}
        </SessionContext.Provider>
    )
}
