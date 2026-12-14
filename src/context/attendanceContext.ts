import { createContext, useContext } from 'react'
import type { AttendanceRecord } from '../data/attendance'

export type AttendanceContextValue = {
  records: AttendanceRecord[]
  recordAttendance: (record: Omit<AttendanceRecord, 'id'>) => void
}

export const AttendanceContext = createContext<AttendanceContextValue | null>(null)

export function useAttendance(): AttendanceContextValue {
  const value = useContext(AttendanceContext)
  if (!value) {
    throw new Error('useAttendance must be used inside AttendanceProvider')
  }
  return value
}