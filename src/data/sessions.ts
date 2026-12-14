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