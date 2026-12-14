import { useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { useIncidents } from '../../context/incidentContext'
import { workstations } from '../../data/workstations'
import { KINDS } from '../../data/incidents'
import type { Incident } from '../../data/incidents'
import Toast from '../../components/Toast'
import './Incidents.css'

function formatDate(ms: number) {
  return new Date(ms).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function kindText(i: Incident) {
  return i.part ? `${i.kind} (${i.part})` : i.kind
}

function Incidents() {
  const { incidents, resolveIncident } = useIncidents()
  const [pc, setPc] = useState('all')
  const [status, setStatus] = useState('all')
  const [generatedAt, setGeneratedAt] = useState<number | null>(null)
  const [toast, setToast] = useState('')

  const shown = incidents
    .filter((i) => (pc === 'all' || i.workstation === pc) && (status === 'all' || i.status === status))
    .sort((a, b) => b.reportedAt - a.reportedAt)

  const open = incidents.filter((i) => i.status === 'Open').length
  const resolved = incidents.length - open

  // The report lists every incident of one computer, oldest first.
  const reportRows = incidents
    .filter((i) => i.workstation === pc)
    .sort((a, b) => a.reportedAt - b.reportedAt)

  function reportText() {
    const lines = [
      `Incident report: ${pc}`,
      `Generated: ${generatedAt ? formatDate(generatedAt) : ''}`,
      `Incidents: ${reportRows.length}`,
      '',
      ...reportRows.map(
        (i) =>
          `${formatDate(i.reportedAt)} | ${kindText(i)} | ${i.description} | Reported by ${i.studentName} (${i.studentId})${i.sessionName ? `, ${i.sessionName}` : ''} | ${i.status}`,
      ),
    ]
    return lines.join('\n')
  }

  function download() {
    const blob = new Blob([reportText()], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `incident-report-${pc}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="in">
      <h1>Incidents</h1>
      <p className="in-subtitle">
        Problems students report: crashes, programs that hang, and hardware faults.
      </p>

      <div className="in-summary">
        <span className="in-chip in-open">Open: {open}</span>
        <span className="in-chip in-done">Resolved: {resolved}</span>
      </div>

      <div className="in-toolbar">
        <div className="in-field">
          <label htmlFor="inPc">Computer</label>
          <select
            id="inPc"
            className="in-input"
            value={pc}
            onChange={(e) => {
              setPc(e.target.value)
              setGeneratedAt(null)
            }}
          >
            <option value="all">All computers</option>
            {workstations.map((w) => (
              <option key={w.id}>{w.id}</option>
            ))}
          </select>
        </div>
        <div className="in-field">
          <label htmlFor="inStatus">Status</label>
          <select
            id="inStatus"
            className="in-input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All</option>
            <option>Open</option>
            <option>Resolved</option>
          </select>
        </div>
        <button
          type="button"
          className="in-btn"
          disabled={pc === 'all'}
          onClick={() => setGeneratedAt(Date.now())}
        >
          <FileText size={16} /> Generate report
        </button>
        {pc === 'all' && (
          <span className="in-hint">Choose a computer to generate its report.</span>
        )}
      </div>

      {generatedAt !== null && pc !== 'all' && (
        <div className="in-panel">
          <h2>Incident report: {pc}</h2>
          <p className="in-muted">
            Generated {formatDate(generatedAt)}. {reportRows.length} incident
            {reportRows.length === 1 ? '' : 's'}:{' '}
            {KINDS.map((k) => `${reportRows.filter((i) => i.kind === k).length} ${k.toLowerCase()}`).join(', ')}.
          </p>
          {reportRows.length === 0 ? (
            <p className="in-muted">Nothing has been reported for {pc}.</p>
          ) : (
            <ol className="in-timeline">
              {reportRows.map((i) => (
                <li key={i.id}>
                  <strong>{formatDate(i.reportedAt)}</strong>
                  <span className="in-kind">{kindText(i)}</span>
                  <p>{i.description}</p>
                  <p className="in-muted">
                    Reported by {i.studentName} ({i.studentId})
                    {i.sessionName ? `, ${i.sessionName}` : ''}. {i.status}.
                  </p>
                </li>
              ))}
            </ol>
          )}
          <button type="button" className="in-btn" onClick={download}>
            <Download size={16} /> Download report
          </button>
        </div>
      )}

      <div className="in-table-wrap">
        {shown.length === 0 ? (
          <p className="in-empty">No incidents match these filters.</p>
        ) : (
          <table className="in-table">
            <thead>
              <tr>
                <th>Reported</th>
                <th>Computer</th>
                <th>Student</th>
                <th>Problem</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((i) => (
                <tr key={i.id}>
                  <td>{formatDate(i.reportedAt)}</td>
                  <td>{i.workstation}</td>
                  <td>{i.studentName}</td>
                  <td>
                    <strong>{kindText(i)}</strong>
                    <span className="in-desc">{i.description}</span>
                  </td>
                  <td>
                    <span className={i.status === 'Open' ? 'in-chip in-open' : 'in-chip in-done'}>
                      {i.status}
                    </span>
                  </td>
                  <td>
                    {i.status === 'Open' && (
                      <button
                        type="button"
                        className="in-small"
                        onClick={() => {
                          resolveIncident(i.id)
                          setToast('Marked as resolved.')
                        }}
                      >
                        Mark resolved
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="in-note">Hardware faults are also recorded in Computer Units.</p>
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  )
}

export default Incidents