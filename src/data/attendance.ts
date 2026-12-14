export type AttendanceStatus = 'Present' | 'Late'

export type AttendanceRecord = {
  id: string
  sessionId: string
  sessionName: string
  className: string
  studentId: string
  workstation: string
  signedInAt: number
  status: AttendanceStatus
}

// A student who signs in more than 15 minutes after the session starts is Late.
export const LATE_AFTER_MS = 15 * 60 * 1000

const at = (time: string) => new Date(`2026-12-08T${time}:00`).getTime()

function sample(
  n: number,
  studentId: string,
  workstation: string,
  time: string,
  status: AttendanceStatus,
): AttendanceRecord {
  return {
    id: `ATT-S${n}`,
    sessionId: 'SES-000',
    sessionName: 'Activity 0',
    className: 'Class A',
    studentId,
    workstation,
    signedInAt: at(time),
    status,
  }
}

// One earlier session, so the page is not empty before the first session.
export const initialAttendance: AttendanceRecord[] = [
  sample(1, 'SAMPLE-0001', 'PC-01', '08:03', 'Present'),
  sample(2, 'SAMPLE-0002', 'PC-02', '08:05', 'Present'),
  sample(3, 'SAMPLE-0003', 'PC-03', '08:24', 'Late'),
  sample(4, 'SAMPLE-0004', 'PC-04', '08:02', 'Present'),
  sample(5, 'SAMPLE-0005', 'PC-05', '08:07', 'Present'),
]