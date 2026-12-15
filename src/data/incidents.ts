import type { Part } from './units'

export type IncidentKind =
  | 'Program crashed'
  | 'Program not responding'
  | 'Hardware fault'
  | 'Other'

export const KINDS: IncidentKind[] = [
  'Program crashed',
  'Program not responding',
  'Hardware fault',
  'Other',
]

export type IncidentStatus = 'Open' | 'Resolved'

export type Incident = {
  id: string
  workstation: string
  studentId: string
  studentName: string
  sessionName: string | null
  sessionId?: string
  kind: IncidentKind
  part: Part | null
  description: string
  reportedAt: number
  status: IncidentStatus
}

const at = (date: string) => new Date(`${date}:00`).getTime()

export const initialIncidents: Incident[] = [
  {
    id: 'INC-S1',
    workstation: 'PC-03',
    studentId: 'SAMPLE-0003',
    studentName: 'Student C',
    sessionName: 'Activity 0',
    sessionId: 'SES-000',
    kind: 'Program not responding',
    part: null,
    description: 'The code editor froze for several minutes while compiling.',
    reportedAt: at('2026-11-20T09:20'),
    status: 'Resolved',
  },
  {
    id: 'INC-S2',
    workstation: 'PC-04',
    studentId: 'SAMPLE-0004',
    studentName: 'Student D',
    sessionName: 'Activity 0',
    kind: 'Program crashed',
    part: null,
    description: 'The browser closed by itself while submitting.',
    reportedAt: at('2026-11-27T10:35'),
    status: 'Resolved',
  },
  {
    id: 'INC-S3',
    workstation: 'PC-04',
    studentId: 'SAMPLE-0004',
    studentName: 'Student D',
    sessionName: 'Activity 0',
    kind: 'Hardware fault',
    part: 'Mouse',
    description: 'The mouse stopped responding in the middle of the activity.',
    reportedAt: at('2026-12-08T08:30'),
    status: 'Open',
  },
]