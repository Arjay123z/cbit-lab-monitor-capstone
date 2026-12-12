import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck, Info, Lock, TriangleAlert } from 'lucide-react'
import { useConflicts } from '../../context/conflictContext'
import { useSession } from '../../context/sessionContext'
import type { Conflict, ConflictResponse } from '../../data/conflicts'
import './Notifications.css'

function StatusChip({ status }: { status: Conflict['status'] }) {
  if (status === 'pending') {
    return (
      <span className="nt-chip nt-chip-pending">
        <TriangleAlert size={12} /> Pending
      </span>
    )
  }
  return (
    <span className="nt-chip nt-chip-done">
      <CircleCheck size={12} /> Responded
    </span>
  )
}

function Notifications() {
  const navigate = useNavigate()
  const { session } = useSession()
  const { conflicts, respond } = useConflicts()
  const [pickedId, setPickedId] = useState('')

  const isExam = session?.type === 'Laboratory Examination'

  const ordered = [...conflicts].reverse()

  const selected =
    ordered.find((c) => c.id === pickedId) ??
    ordered.find((c) => c.status === 'pending') ??
    ordered[0] ??
    null

  function handleRespond(response: ConflictResponse) {
    if (!selected) return
    respond(selected.id, response)
  }

  function renderNote(c: Conflict) {
    if (c.response === 'closure') {
      if (c.result === 'closed') {
        return (
          <div className="nt-note nt-note-blue">
            <CircleCheck size={16} />
            <div>
              <strong>Application closed successfully</strong>
              <p>
                {c.workstation} reported that {c.application} was closed.
              </p>
            </div>
          </div>
        )
      }
      return (
        <div className="nt-note nt-note-warn">
          <TriangleAlert size={16} />
          <div>
            <strong>Requested</strong>
            <p>
              Waiting for the result from {c.workstation}. “Closed” appears only
              after the workstation reports it.
            </p>
          </div>
        </div>
      )
    }
    if (c.response === 'warned') {
      return (
        <div className="nt-note nt-note-blue">
          <CircleCheck size={16} />
          <div>
            <strong>Warning issued</strong>
            <p>The warning appears on the screen of {c.workstation}.</p>
          </div>
        </div>
      )
    }
    if (c.response === 'dismissed') {
      return (
        <div className="nt-note nt-note-blue">
          <CircleCheck size={16} />
          <div>
            <strong>Dismissed</strong>
            <p>Nothing was sent to the student.</p>
          </div>
        </div>
      )
    }
    return null
  }

  let body

  if (!session) {
    body = (
      <div className="nt-empty">
        <Info size={32} />
        <h2>No active session</h2>
        <p>Start a session to receive application rule notifications.</p>
        <button
          type="button"
          className="nt-btn"
          onClick={() => navigate('/instructor/sessions')}
        >
          Open Sessions
        </button>
      </div>
    )
  } else if (isExam) {
    body = (
      <div className="nt-empty">
        <Lock size={32} />
        <h2>Examination in progress</h2>
        <p>
          The Student Client blocks unauthorized applications and warns the
          student. No notification response is needed. Blocked attempts are
          recorded in Event Records.
        </p>
        <button
          type="button"
          className="nt-btn"
          onClick={() => navigate('/instructor/events')}
        >
          Open Event Records
        </button>
      </div>
    )
  } else if (!selected) {
    body = (
      <div className="nt-empty">
        <CircleCheck size={32} />
        <h2>No application conflicts detected by the current rules</h2>
        <p>
          This only covers the rules set for this session. It does not mean
          nothing else happened.
        </p>
      </div>
    )
  } else {
    const done = selected.status === 'responded'
    body = (
      <div className="nt-layout">
        <section className="nt-card">
          <h2 className="nt-card-title">Notifications</h2>
          {ordered.map((c) => (
            <button
              key={c.id}
              type="button"
              className={
                c.id === selected.id ? 'nt-item nt-item-on' : 'nt-item'
              }
              onClick={() => setPickedId(c.id)}
            >
              <strong>
                <TriangleAlert size={16} /> Application rule conflict detected
              </strong>
              <span>
                {c.workstation}, {c.student}, {c.application}, {c.time}
              </span>
              <StatusChip status={c.status} />
            </button>
          ))}
        </section>

        <section className="nt-card nt-detail">
          <div className="nt-detail-head">
            <TriangleAlert size={20} className="nt-warn-icon" />
            <h2>Application Rule Conflict Detected</h2>
            <StatusChip status={selected.status} />
          </div>

          <dl className="nt-facts">
            <div>
              <dt>Workstation</dt>
              <dd>{selected.workstation}</dd>
            </div>
            <div>
              <dt>Student</dt>
              <dd>
                {selected.student} ({selected.studentId})
              </dd>
            </div>
            <div>
              <dt>Application</dt>
              <dd>{selected.application}</dd>
            </div>
            <div>
              <dt>Rule violated</dt>
              <dd>{selected.rule}</dd>
            </div>
            <div>
              <dt>Time detected</dt>
              <dd>{selected.time}</dd>
            </div>
          </dl>

          <h3 className="nt-response-title">Your response</h3>
          <div className="nt-actions">
            <button
              type="button"
              className="nt-btn"
              disabled={done}
              onClick={() => handleRespond('dismissed')}
            >
              Dismiss notification
            </button>
            <button
              type="button"
              className="nt-btn"
              disabled={done}
              onClick={() => handleRespond('warned')}
            >
              Issue warning
            </button>
            <button
              type="button"
              className="nt-btn nt-btn-primary"
              disabled={done}
              onClick={() => handleRespond('closure')}
            >
              Request application closure
            </button>
          </div>
          <p className="nt-help">
            Dismiss sends nothing to the student. A warning appears on the
            student’s screen. Closure is a request: the result appears only
            after the workstation reports it.
          </p>

          {renderNote(selected)}

          <div className="nt-note nt-note-grey">
            <Info size={16} />
            <p>
              A detected conflict is not proof of misconduct. The account shows
              which student signed in on this workstation, not who is at the
              computer.
            </p>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="nt">
      <h1>Notifications</h1>
      <p className="nt-subtitle">
        {isExam
          ? 'Violation notifications apply to Laboratory Activities.'
          : 'Review a detected conflict and choose a response.'}
      </p>
      {body}
    </div>
  )
}

export default Notifications