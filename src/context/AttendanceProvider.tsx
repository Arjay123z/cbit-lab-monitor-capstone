import type { ReactNode } from 'react'
import { AttendanceContext } from './attendanceContext'
import { initialAttendance } from '../data/attendance'
import type { AttendanceRecord } from '../data/attendance'
import { usePersistentState } from '../hooks/usePersistentState'

export function AttendanceProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = usePersistentState<AttendanceRecord[]>(
    'attendance',
    initialAttendance,
  )

  // One record per student per session: signing in again changes nothing.
  function recordAttendance(record: Omit<AttendanceRecord, 'id'>) {
    setRecords((previous) => {
      const exists = previous.some(
        (r) => r.sessionId === record.sessionId && r.studentId === record.studentId,
      )
      if (exists) return previous
      return [...previous, { ...record, id: `ATT-${Date.now()}` }]
    })
  }

  return (
    <AttendanceContext.Provider value={{ records, recordAttendance }}>
      {children}
    </AttendanceContext.Provider>
  )
}