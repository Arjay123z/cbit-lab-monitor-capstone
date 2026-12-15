import { useState } from 'react'
import { CircleCheck, CircleX } from 'lucide-react'
import { useSession } from '../../context/sessionContext'
import { useStudent } from '../../context/studentContext'
import { useIncidents } from '../../context/incidentContext'
import { useUnits } from '../../context/unitContext'
import { THIS_WORKSTATION } from '../../data/studentClient'
import { KINDS } from '../../data/incidents'
import type { IncidentKind } from '../../data/incidents'
import { PARTS } from '../../data/units'
import type { Part } from '../../data/units'
import SignInRequired from './SignInRequired'
import './StudentPages.css'

function ReportProblem() {
  const { session } = useSession()
  const { student } = useStudent()
  const { reportIncident } = useIncidents()
  const { logFailure } = useUnits()
  const [kind, setKind] = useState<IncidentKind>('Program crashed')
  const [part, setPart] = useState<Part>('Mouse')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  if (!student) {
    return (
      <SignInRequired
        title="Sign in to report a problem"
        text="You can report a problem with this computer after you sign in."
      />
    )
  }

  const hardware = kind === 'Hardware fault'

  function handleSend() {
    if (!student) return
    const text = description.trim()
    if (!text) {
      setError('Describe what happened so your instructor can help.')
      return
    }
    reportIncident({
      workstation: THIS_WORKSTATION,
      studentId: student.id,
      studentName: student.name,
      sessionName: session ? session.name : null,
      sessionId: session?.id,
      kind,
      part: hardware ? part : null,
      description: text,
    })
    // A hardware fault is also written to this computer's record.
    if (hardware) logFailure(THIS_WORKSTATION, part, text)
    setError('')
    setSent(true)
  }

  function handleAnother() {
    setDescription('')
    setKind('Program crashed')
    setSent(false)
  }

  return (
    <div className="sp-card">
      <h1>Report a problem</h1>
      <p className="sp-subtitle">
        Tell your instructor about a crash, a program that hangs, or a faulty part on{' '}
        {THIS_WORKSTATION}.
      </p>

      {sent ? (
        <>
          <div className="sp-msg sp-msg-ok">
            <CircleCheck size={16} />
            <div>
              <strong>Report sent</strong>
              <p>Your instructor can see it, with the time and this computer.</p>
            </div>
          </div>
          <button type="button" className="sp-btn sp-btn-big" onClick={handleAnother}>
            Report another problem
          </button>
        </>
      ) : (
        <>
          <label htmlFor="rpKind">What kind of problem is it?</label>
          <select
            id="rpKind"
            className="sp-input"
            value={kind}
            onChange={(e) => setKind(e.target.value as IncidentKind)}
          >
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>

          {hardware && (
            <>
              <label htmlFor="rpPart">Which part?</label>
              <select
                id="rpPart"
                className="sp-input"
                value={part}
                onChange={(e) => setPart(e.target.value as Part)}
              >
                {PARTS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </>
          )}

          <label htmlFor="rpText">What happened?</label>
          <textarea
            id="rpText"
            className={error ? 'sp-input sp-input-error sp-textarea' : 'sp-input sp-textarea'}
            rows={4}
            value={description}
            placeholder="Example: the mouse stopped moving while I was typing"
            onChange={(e) => setDescription(e.target.value)}
          />
          {error && (
            <p className="sp-field-error" role="alert">
              <CircleX size={14} />
              <span>{error}</span>
            </p>
          )}

          <button type="button" className="sp-primary" onClick={handleSend}>
            Send report
          </button>
        </>
      )}
    </div>
  )
}

export default ReportProblem