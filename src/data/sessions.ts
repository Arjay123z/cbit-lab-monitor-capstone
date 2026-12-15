export type Session = {
    id: string
    name: string
    type: 'Laboratory Activity' | 'Laboratory Examination'
    status: 'Running' | 'Ended'
    className: string
    startedBy: string
    instructorId: string
    startedAt?: number
    durationMin?: number
}

export const currentSession: Session = {
    id: 'SES-001',
    name: 'Activity 1',
    type: 'Laboratory Activity',
    status: 'Running',
    className: 'Class A',
    startedBy: 'Instructor A',
    instructorId: 'INS-001',
}

export type SessionLogEntry = {
    id: string
    name: string
    type: Session['type']
    className: string
    startedAt: number
    endedAt: number | null
}

const at = (date: string) => new Date(`${date}:00`).getTime()

// One earlier session, so the reports are not empty before the first session.
export const initialSessionLog: SessionLogEntry[] = [
    {
        id: 'SES-000',
        name: 'Activity 0',
        type: 'Laboratory Activity',
        className: 'Class A',
        startedAt: at('2026-12-08T08:00'),
        endedAt: at('2026-12-08T10:00'),
    },
]