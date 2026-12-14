import { useState } from 'react'
import { Download, UserCheck } from 'lucide-react'
import { useSession } from '../../context/sessionContext'
import { useAttendance } from '../../context/attendanceContext'
import { useLab } from '../../context/labContext'
import EmptyState from '../../components/EmptyState'
import './Attendance.css'

type RowStatus = 'Present' | 'Late' | 'Absent' | 'Not yet signed in'

type Row = {
  studentId: string
  name: string
  status: RowStatus
  time: string
  workstation: string
}

const CHIP: Record<RowStatus, string> = {
  Present: 'at-chip at-present',
  Late: 'at-chip at-late',
  Absent: 'at-chip at-absent',
  'Not yet signed in': 'at-chip at-waiting',
}

function formatTime(ms: number) {
  return new Date(ms).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function Attendance() {
  const { session } = useSession()
  const { records } = useAttendance()
  const { students, enrollments, classes } = useLab()
  const [picked, setPicked] = useState('')

  // The running session first, then every session that has records.
  const options: { id: string; name: string; className: string }[] = []
  if (session) {
    options.push({ id: session.id, name: session.name, className: session.className })
  }
  for (const r of [...records].reverse()) {
    if (!options.some((o) => o.id === r.sessionId)) {
      options.push({ id: r.sessionId, name: r.sessionName, className: r.className })
    }
  }
  const chosen = options.find((o) => o.id === picked) ?? options[0]

  if (!chosen) {
    return (
      <div className="at">
        <h1>Attendance</h1>
        <p className="at-subtitle">
          Recorded automatically when a student signs in to a session.
        </p>
        <EmptyState
          icon={<UserCheck size={28} />}
          title="No attendance yet"
          text="Attendance is recorded when students sign in during a session. Start a session to begin."
        />
      </div>
    )
  }

  const running = session?.id === chosen.id
  const classItem = classes.find((c) => c.name === chosen.className)
  const enrolledIds = enrollments
    .filter((e) => e.classId === classItem?.id)
    .map((e) => e.studentId)

  const rows: Row[] = students
    .filter((s) => s.active && enrolledIds.includes(s.id))
    .map((s) => {
      const record = records.find(
        (r) => r.sessionId === chosen.id && r.studentId === s.id,
      )
      if (record) {
        return {
          studentId: s.id,
          name: s.name,
          status: record.status,
          time: formatTime(record.signedInAt),
          workstation: record.workstation,
        }
      }
      return {
        studentId: s.id,
        name: s.name,
        status: running ? 'Not yet signed in' : 'Absent',
        time: '—',
        workstation: '—',
      }
    })

  const count = (status: RowStatus) => rows.filter((r) => r.status === status).length

  function exportCsv() {
    const lines = [
      'Student ID,Name,Status,Signed in,Workstation',
      ...rows.map((r) =>
        [r.studentId, r.name, r.status, r.time, r.workstation]
          .map((cell) => `"${cell.replace(/"/g, '""')}"`)
          .join(','),
      ),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `attendance-${chosen.className}-${chosen.name}.csv`.replace(/\s+/g, '-')
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="at">
      <h1>Attendance</h1>
      <p className="at-subtitle">
        Recorded automatically when a student signs in to a session.
      </p>

      <div className="at-toolbar">
        <div className="at-field">
          <label htmlFor="atSession">Session</label>
          <select
            id="atSession"
            className="at-select"
            value={chosen.id}
            onChange={(e) => setPicked(e.target.value)}
          >
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} ({o.className}){session?.id === o.id ? ' - running' : ''}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="at-export" onClick={exportCsv}>
          <Download size={16} /> Export attendance list
        </button>
      </div>

      <div className="at-summary">
        <span className="at-chip at-present">Present: {count('Present')}</span>
        <span className="at-chip at-late">Late: {count('Late')}</span>
        {running ? (
          <span className="at-chip at-waiting">
            Not yet signed in: {count('Not yet signed in')}
          </span>
        ) : (
          <span className="at-chip at-absent">Absent: {count('Absent')}</span>
        )}
      </div>

      <div className="at-table-wrap">
        <table className="at-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Status</th>
              <th>Signed in</th>
              <th>Workstation</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.studentId}>
                <td>{r.studentId}</td>
                <td>{r.name}</td>
                <td>
                  <span className={CHIP[r.status]}>{r.status}</span>
                </td>
                <td>{r.time}</td>
                <td>{r.workstation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="at-note">
        A student who signs in more than 15 minutes after the session starts is marked Late.
      </p>
    </div>
  )
}

export default Attendance