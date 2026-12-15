import { useState } from 'react'
import { CircleCheck, Clock, Info, Inbox } from 'lucide-react'
import { useSession } from '../../context/sessionContext'
import { useSubmissions } from '../../context/submissionContext'
import { useLab } from '../../context/labContext'
import { initialSubmissions } from '../../data/submissions'
import type { SubmittedFile, SubmissionRow } from '../../data/submissions'
import EmptyState from '../../components/EmptyState'
import './Submissions.css'

function Submissions() {
  const { session } = useSession()
  const { submissions } = useSubmissions()
  const { students } = useLab()

  const rows: SubmissionRow[] = initialSubmissions.map((r) => ({
    ...r,
    files: [...r.files],
  }))
  for (const s of submissions) {
    if (s.status !== 'Received') continue
      // Files from other sessions belong to their own session.
    if (s.sessionId && s.sessionId !== session?.id) continue
    const name = students.find((st) => st.id === s.studentId)?.name ?? s.studentId
    const file: SubmittedFile = { name: s.fileName, time: s.time }
    const row = rows.find((r) => r.student === name)
    if (row) row.files.push(file)
    else rows.push({ id: s.studentId, student: name, files: [file] })
  }
  const [notice, setNotice] = useState('')

  function handleOpen(file: SubmittedFile) {
    setNotice(
      `${file.name} is a stored file and is never run. A preview is not available in this prototype.`,
    )
  }

  function handleDownload(student: string, file: SubmittedFile) {
    const text = `Prototype copy of ${file.name}\nSubmitted by ${student} at ${file.time}.\n`
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    link.click()
    URL.revokeObjectURL(url)
    setNotice(`Downloaded ${file.name}.`)
  }

if (!session) {
  return (
    <div className="sb">
      <h1>Submissions</h1>
      <p className="sb-subtitle">
        Files students submitted in a session, organized by student.
      </p>
      <EmptyState
        icon={<Inbox size={28} />}
        title="No submissions to show"
        text="Submissions are collected per session. Start a session, or choose an earlier one in Event Records."
      />
    </div>
  )
}

  const notSubmitted = rows.filter((r) => r.files.length === 0)

  return (
    <div className="sb">
      <h1>Submissions</h1>
      <p className="sb-subtitle">{session.name}, organized by student.</p>

      {notice && (
        <div className="sb-notice">
          <Info size={16} />
          <p>{notice}</p>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="sb-empty">
          <Info size={32} />
          <h2>No students have signed in yet</h2>
          <p>Students appear here after they sign in during the session.</p>
        </div>
      ) : (
        <div className="sb-layout">
          <div className="sb-table-wrap">
            <table className="sb-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Status</th>
                  <th>File</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const latest = row.files[row.files.length - 1]
                  return (
                    <tr key={row.id}>
                      <td>{row.student}</td>
                      <td>
                        {latest ? (
                          <span className="sb-chip sb-chip-done">
                            <CircleCheck size={12} /> Submitted
                          </span>
                        ) : (
                          <span className="sb-chip sb-chip-none">
                            <Clock size={12} /> Not submitted
                          </span>
                        )}
                      </td>
                      <td>
                        {latest ? (
                          <>
                            <span>{latest.name}</span>
                            {row.files.length > 1 && (
                              <span className="sb-small">
                                Latest of {row.files.length}. Earlier ones are
                                kept.
                              </span>
                            )}
                          </>
                        ) : (
                          'None'
                        )}
                      </td>
                      <td>{latest ? latest.time : 'None'}</td>
                      <td>
                        {latest && (
                          <div className="sb-actions">
                            <button
                              type="button"
                              className="sb-btn sb-btn-small"
                              onClick={() => handleOpen(latest)}
                            >
                              Open
                            </button>
                            <button
                              type="button"
                              className="sb-btn sb-btn-small"
                              onClick={() => handleDownload(row.student, latest)}
                            >
                              Download
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <aside className="sb-side">
            <h3>Not submitted ({notSubmitted.length})</h3>
            {notSubmitted.length === 0 ? (
              <p className="sb-side-text">Everyone has submitted.</p>
            ) : (
              <ul>
                {notSubmitted.map((r) => (
                  <li key={r.id}>{r.student}</li>
                ))}
              </ul>
            )}
            <p className="sb-small">
              Only students who signed in during the session are listed.
              Submitted files are stored and never run. Only the responsible
              instructor can review and download them.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}

export default Submissions