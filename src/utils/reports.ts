import type { AttendanceRecord } from '../data/attendance'
import type { ClassItem } from '../data/classes'
import type { Conflict } from '../data/conflicts'
import type { Enrollment } from '../data/enrollments'
import type { Incident } from '../data/incidents'
import type { SessionLogEntry } from '../data/sessions'
import type { Student } from '../data/students'
import type { UnitRecord } from '../data/units'
import type { SubmissionItem } from '../context/submissionContext'

export type ReportData = {
  attendance: AttendanceRecord[]
  conflicts: Conflict[]
  incidents: Incident[]
  submissions: SubmissionItem[]
  students: Student[]
  enrollments: Enrollment[]
  classes: ClassItem[]
  units: UnitRecord[]
}

export type AttendanceLabel = 'Present' | 'Late' | 'Absent' | 'Not yet signed in'

export type StudentRow = {
  studentId: string
  name: string
  attendance: AttendanceLabel
  workstation: string
  submitted: string | null
  violations: number
  incidents: number
}

export type SessionReport = {
  rows: StudentRow[]
  enrolled: number
  present: number
  late: number
  absent: number
  waiting: number
  submittedCount: number
  violations: Conflict[]
  incidents: Incident[]
}

// Everything that happened in one session: attendance, violations, submissions, incidents.
export function buildSessionReport(entry: SessionLogEntry, data: ReportData): SessionReport {
  const classItem = data.classes.find((c) => c.name === entry.className)
  const enrolledIds = data.enrollments
    .filter((e) => e.classId === classItem?.id)
    .map((e) => e.studentId)
  const violations = data.conflicts.filter((c) => c.sessionId === entry.id)
  const incidents = data.incidents.filter((i) => i.sessionId === entry.id)
  const running = entry.endedAt === null

  const rows: StudentRow[] = data.students
    .filter((s) => s.active && enrolledIds.includes(s.id))
    .map((s) => {
      const record = data.attendance.find(
        (r) => r.sessionId === entry.id && r.studentId === s.id,
      )
      const files = data.submissions.filter(
        (x) => x.sessionId === entry.id && x.studentId === s.id && x.status === 'Received',
      )
      return {
        studentId: s.id,
        name: s.name,
        attendance: record ? record.status : running ? 'Not yet signed in' : 'Absent',
        workstation: record ? record.workstation : '—',
        submitted: files.length > 0 ? files[files.length - 1].fileName : null,
        violations: violations.filter((c) => c.studentId === s.id).length,
        incidents: incidents.filter((i) => i.studentId === s.id).length,
      }
    })

  const count = (label: AttendanceLabel) => rows.filter((r) => r.attendance === label).length

  return {
    rows,
    enrolled: rows.length,
    present: count('Present'),
    late: count('Late'),
    absent: count('Absent'),
    waiting: count('Not yet signed in'),
    submittedCount: rows.filter((r) => r.submitted !== null).length,
    violations,
    incidents,
  }
}

export type PcRow = {
  id: string
  sessionsUsed: number
  utilization: number
  hardware: number
  program: number
  total: number
  open: number
}

export type UsageReport = {
  sessions: { entry: SessionLogEntry; report: SessionReport }[]
  enrolled: number
  attended: number
  violations: number
  incidents: number
  submitted: number
  pcs: PcRow[]
  worst: PcRow[]
}

// The laboratory over a period: all sessions that started since `since`.
export function buildUsage(
  log: SessionLogEntry[],
  since: number,
  data: ReportData,
): UsageReport {
  const inPeriod = log.filter((e) => e.startedAt >= since)
  const sessions = inPeriod.map((entry) => ({ entry, report: buildSessionReport(entry, data) }))
  const ids = inPeriod.map((e) => e.id)

  const pcs: PcRow[] = data.units.map((u) => {
    const used = new Set(
      data.attendance
        .filter((r) => r.workstation === u.id && ids.includes(r.sessionId))
        .map((r) => r.sessionId),
    ).size
    const hardware = u.failures.filter((f) => f.reportedAt >= since).length
    const program = data.incidents.filter(
      (i) => i.workstation === u.id && i.kind !== 'Hardware fault' && i.reportedAt >= since,
    ).length
    return {
      id: u.id,
      sessionsUsed: used,
      utilization: ids.length > 0 ? Math.round((used / ids.length) * 100) : 0,
      hardware,
      program,
      total: hardware + program,
      open: u.failures.filter((f) => !f.resolved).length,
    }
  })

  const sum = (pick: (r: SessionReport) => number) =>
    sessions.reduce((total, s) => total + pick(s.report), 0)

  return {
    sessions,
    enrolled: sum((r) => r.enrolled),
    attended: sum((r) => r.present + r.late),
    violations: sum((r) => r.violations.length),
    incidents: sum((r) => r.incidents.length),
    submitted: sum((r) => r.submittedCount),
    pcs,
    worst: pcs
      .filter((p) => p.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5),
  }
}