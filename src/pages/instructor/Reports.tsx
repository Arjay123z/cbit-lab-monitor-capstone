import { useState } from 'react'
import { Download } from 'lucide-react'
import { useSession } from '../../context/sessionContext'
import { useAttendance } from '../../context/attendanceContext'
import { useConflicts } from '../../context/conflictContext'
import { useIncidents } from '../../context/incidentContext'
import { useSubmissions } from '../../context/submissionContext'
import { useLab } from '../../context/labContext'
import { useUnits } from '../../context/unitContext'
import { buildSessionReport, buildUsage } from '../../utils/reports'
import type { ReportData } from '../../utils/reports'
import './Reports.css'

type View = 'session' | 'usage'

const DAY = 24 * 60 * 60 * 1000

function formatDate(ms: number) {
  return new Date(ms).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function percent(part: number, whole: number) {
  return whole > 0 ? `${Math.round((part / whole) * 100)}%` : '—'
}

function download(name: string, lines: string[]) {
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

const cell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`

function Reports() {
  const { sessionLog } = useSession()
  const { records } = useAttendance()
  const { conflicts } = useConflicts()
  const { incidents } = useIncidents()
  const { submissions } = useSubmissions()
  const { students, enrollments, classes } = useLab()
  const { units } = useUnits()

  const [view, setView] = useState<View>('session')
  const [picked, setPicked] = useState('')
  const [period, setPeriod] = useState('semester')
  const [now] = useState(() => Date.now())

  const data: ReportData = {
    attendance: records,
    conflicts,
    incidents,
    submissions,
    students,
    enrollments,
    classes,
    units,
  }

  const newestFirst = [...sessionLog].sort((a, b) => b.startedAt - a.startedAt)
  const entry = newestFirst.find((e) => e.id === picked) ?? newestFirst[0]

  const since =
    period === 'week'
      ? now - 7 * DAY
      : period === 'month'
        ? now - 30 * DAY
        : new Date('2026-08-01T00:00:00').getTime()

  function sessionCsv() {
    if (!entry) return
    const r = buildSessionReport(entry, data)
    download(`session-report-${entry.name}.csv`.replace(/\s+/g, '-'), [
      'Student ID,Name,Attendance,Workstation,Submitted,Rule violations,Incidents',
      ...r.rows.map((x) =>
        [x.studentId, x.name, x.attendance, x.workstation, x.submitted ?? 'None', x.violations, x.incidents]
          .map(cell)
          .join(','),
      ),
    ])
  }

  const usage = buildUsage(sessionLog, since, data)

  function usageCsv() {
    download('lab-usage-report.csv', [
      'Computer,Sessions used,Utilization,Hardware failures,Program problems,Open failures',
      ...usage.pcs.map((p) =>
        [p.id, p.sessionsUsed, `${p.utilization}%`, p.hardware, p.program, p.open]
          .map(cell)
          .join(','),
      ),
    ])
  }

  function card(title: string, big: string, small: string) {
    return (
      <div className="rp-card">
        <p className="rp-card-title">{title}</p>
        <p className="rp-card-big">{big}</p>
        <p className="rp-card-small">{small}</p>
      </div>
    )
  }

  function sessionView() {
    if (!entry) return <p className="rp-muted">No sessions yet. Start a session first.</p>
    const r = buildSessionReport(entry, data)
    const responded = (kind: string) => r.violations.filter((c) => c.response === kind).length
    const pending = r.violations.filter((c) => c.status === 'pending').length

    return (
      <>
        <div className="rp-toolbar">
          <div className="rp-field">
            <label htmlFor="rpSession">Session</label>
            <select
              id="rpSession"
              className="rp-input"
              value={entry.id}
              onChange={(e) => setPicked(e.target.value)}
            >
              {newestFirst.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.className}){e.endedAt === null ? ' - running' : ''}
                </option>
              ))}
            </select>
          </div>
          <button type="button" className="rp-btn" onClick={sessionCsv}>
            <Download size={16} /> Download report
          </button>
        </div>
        <p className="rp-muted">
          {entry.type}, {entry.className}. Started {formatDate(entry.startedAt)}.{' '}
          {entry.endedAt === null ? 'Still running.' : `Ended ${formatDate(entry.endedAt)}.`}
        </p>

        <div className="rp-cards">
          {card(
            'Attendance',
            `${r.present + r.late} of ${r.enrolled}`,
            `Present ${r.present}, late ${r.late}, ${r.waiting > 0 ? `not yet ${r.waiting}` : `absent ${r.absent}`}`,
          )}
          {card(
            'Rule violations',
            String(r.violations.length),
            `Warned ${responded('warned')}, closure ${responded('closure')}, dismissed ${responded('dismissed')}, waiting ${pending}`,
          )}
          {card('Submissions', `${r.submittedCount} of ${r.enrolled}`, 'Students who submitted a file')}
          {card(
            'Incidents',
            String(r.incidents.length),
            `${r.incidents.filter((i) => i.status === 'Open').length} still open`,
          )}
        </div>

        <div className="rp-table-wrap">
          <table className="rp-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Attendance</th>
                <th>Workstation</th>
                <th>Submitted</th>
                <th>Violations</th>
                <th>Incidents</th>
              </tr>
            </thead>
            <tbody>
              {r.rows.map((x) => (
                <tr key={x.studentId}>
                  <td>
                    {x.name}
                    <span className="rp-id">{x.studentId}</span>
                  </td>
                  <td>
                    <span
                      className={
                        x.attendance === 'Present'
                          ? 'rp-chip rp-good'
                          : x.attendance === 'Late'
                            ? 'rp-chip rp-warn'
                            : x.attendance === 'Absent'
                              ? 'rp-chip rp-bad'
                              : 'rp-chip rp-wait'
                      }
                    >
                      {x.attendance}
                    </span>
                  </td>
                  <td>{x.workstation}</td>
                  <td>{x.submitted ?? 'None'}</td>
                  <td>{x.violations}</td>
                  <td>{x.incidents}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )
  }

  function usageView() {
    return (
      <>
        <div className="rp-toolbar">
          <div className="rp-field">
            <label htmlFor="rpPeriod">Period</label>
            <select
              id="rpPeriod"
              className="rp-input"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="semester">This semester (since Aug 1)</option>
              <option value="month">Last 30 days</option>
              <option value="week">Last 7 days</option>
            </select>
          </div>
          <button type="button" className="rp-btn" onClick={usageCsv}>
            <Download size={16} /> Download report
          </button>
        </div>

        <div className="rp-cards">
          {card('Sessions held', String(usage.sessions.length), 'In this period')}
          {card(
            'Average attendance',
            percent(usage.attended, usage.enrolled),
            `${usage.attended} of ${usage.enrolled} enrolled students attended`,
          )}
          {card('Rule violations', String(usage.violations), 'Detected across these sessions')}
          {card('Incidents', String(usage.incidents), 'Reported during these sessions')}
        </div>

        <h2>Computer utilization</h2>
        <div className="rp-table-wrap">
          <table className="rp-table">
            <thead>
              <tr>
                <th>Computer</th>
                <th>Sessions used</th>
                <th>Utilization</th>
                <th>Hardware failures</th>
                <th>Program problems</th>
              </tr>
            </thead>
            <tbody>
              {usage.pcs.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.id}</strong>
                  </td>
                  <td>{p.sessionsUsed}</td>
                  <td>
                    <span className="rp-bar">
                      <span style={{ width: `${p.utilization}%` }} />
                    </span>
                    {p.utilization}%
                  </td>
                  <td>{p.hardware}</td>
                  <td>{p.program}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>Computers that fail most</h2>
        {usage.worst.length === 0 ? (
          <p className="rp-muted">No failures or program problems in this period.</p>
        ) : (
          <ol className="rp-worst">
            {usage.worst.map((p) => (
              <li key={p.id}>
                <strong>{p.id}</strong>
                <span className="rp-bar rp-bar-bad">
                  <span style={{ width: `${(p.total / usage.worst[0].total) * 100}%` }} />
                </span>
                {p.total} total: {p.hardware} hardware, {p.program} program
                {p.open > 0 ? `. ${p.open} still open.` : '.'}
              </li>
            ))}
          </ol>
        )}

        <h2>Sessions in this period</h2>
        {usage.sessions.length === 0 ? (
          <p className="rp-muted">No sessions in this period.</p>
        ) : (
          <div className="rp-table-wrap">
            <table className="rp-table">
              <thead>
                <tr>
                  <th>Session</th>
                  <th>Type</th>
                  <th>Class</th>
                  <th>Started</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {usage.sessions.map(({ entry: e, report }) => (
                  <tr key={e.id}>
                    <td>{e.name}</td>
                    <td>{e.type}</td>
                    <td>{e.className}</td>
                    <td>{formatDate(e.startedAt)}</td>
                    <td>{percent(report.present + report.late, report.enrolled)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </>
    )
  }

  return (
    <div className="rp">
      <h1>Reports</h1>
      <p className="rp-subtitle">
        Attendance, rule violations, submissions and incidents, per session or over a semester.
      </p>

      <div className="rp-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'session'}
          className={view === 'session' ? 'rp-tab rp-tab-on' : 'rp-tab'}
          onClick={() => setView('session')}
        >
          Session report
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'usage'}
          className={view === 'usage' ? 'rp-tab rp-tab-on' : 'rp-tab'}
          onClick={() => setView('usage')}
        >
          Lab usage
        </button>
      </div>

      {view === 'session' ? sessionView() : usageView()}
    </div>
  )
}

export default Reports