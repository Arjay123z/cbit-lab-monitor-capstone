export type ConflictStatus = 'pending' | 'responded'
export type ConflictResponse = 'dismissed' | 'warned' | 'closure'

export type Conflict = {
  id: string
  workstation: string
  student: string
  studentId: string
  application: string
  rule: string
  time: string
  status: ConflictStatus
  response: ConflictResponse | null
  sessionId?: string
  warningSeen?: boolean
  result?: 'closed'
}
export const initialConflicts: Conflict[] = [
  {
    id: 'CF-001',
    sessionId: 'SES-000',
    workstation: 'PC-03',
    student: 'Student C',
    studentId: 'SAMPLE-0003',
    application: 'game.exe',
    rule: 'Blocklist: game.exe',
    time: '10:42',
    status: 'pending',
    response: null,
  },
]