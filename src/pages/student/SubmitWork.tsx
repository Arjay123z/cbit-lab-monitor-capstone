import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { CircleCheck, CircleX, Clock } from 'lucide-react'
import { useSession } from '../../context/sessionContext'
import { useStudent } from '../../context/studentContext'
import { useSubmissions } from '../../context/submissionContext'
import { nowTime } from '../../utils/time'
import SignInRequired from './SignInRequired'
import './StudentPages.css'

type Phase = 'idle' | 'sending' | 'failed' | 'received'
type ItemStatus = 'Failed' | 'Received' | 'Not submitted'

type ListItem = {
  id: string
  fileName: string
  time: string
  status: ItemStatus
}

const MAX_BYTES = 10 * 1024 * 1024

function StatusChip({ status }: { status: ItemStatus }) {
  if (status === 'Failed') {
    return (
      <span className="sp-chip sp-chip-failed">
        <CircleX size={12} /> Failed
      </span>
    )
  }
  if (status === 'Received') {
    return (
      <span className="sp-chip sp-chip-ok">
        <CircleCheck size={12} /> Received
      </span>
    )
  }
  return (
    <span className="sp-chip sp-chip-none">
      <Clock size={12} /> Not submitted
    </span>
  )
}

function SubmitWork() {
  const { session } = useSession()
  const { student } = useStudent()
  const { submissions, draft, setDraft, addSubmission } = useSubmissions()
  const [phase, setPhase] = useState<Phase>('idle')
  const [fileError, setFileError] = useState('')

  if (!student) {
    return (
      <SignInRequired
        title="Sign in to submit your work"
        text="You can submit a file only after you sign in during a session."
      />
    )
  }

  const ended = session === null
  const disabled = ended || phase === 'sending'
  const mine = submissions.filter((s) => s.studentId === student.id)

  const items: ListItem[] = mine.map((s) => ({
    id: s.id,
    fileName: s.fileName,
    time: s.time,
    status: s.status,
  }))
  if (ended && draft) {
    items.push({
      id: 'draft',
      fileName: draft.name,
      time: draft.chosenAt,
      status: 'Not submitted',
    })
  }

  function handleChoose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > MAX_BYTES) {
      setFileError('The file is too large. The limit is 10 MB.')
      event.target.value = ''
      return
    }

    setFileError('')
    setDraft({ name: file.name, chosenAt: nowTime() })
    setPhase('idle')
    event.target.value = ''
  }

  function handleSubmit() {
    if (!draft || !student) {
      setFileError('Choose a file first.')
      return
    }

    const fileName = draft.name
    const studentId = student.id
    const firstAttempt = mine.length === 0

    setFileError('')
    setPhase('sending')

    window.setTimeout(() => {
      if (firstAttempt) {
        addSubmission({ studentId, fileName, time: nowTime(), status: 'Failed', sessionId: session?.id })
        setPhase('failed')
      } else {
        addSubmission({ studentId, fileName, time: nowTime(), status: 'Received', sessionId: session?.id })
        setDraft(null)
        setPhase('received')
      }
    }, 1200)
  }

  function handleAnother() {
    setDraft(null)
    setPhase('idle')
  }

  return (
    <div className="sp-card">
      <h1>Submit your output</h1>
      <p className="sp-subtitle">{session ? session.name : 'Your last session'}</p>

      {phase === 'received' ? (
        <>
          <div className="sp-msg sp-msg-ok">
            <CircleCheck size={16} />
            <div>
              <strong>Received</strong>
              <p>
                The whole file is stored. You can submit again; your latest file
                counts.
              </p>
            </div>
          </div>
          <button type="button" className="sp-btn sp-btn-big" onClick={handleAnother}>
            Submit another file
          </button>
        </>
      ) : (
        <>
          <div className="sp-file-row">
            <span>{draft ? draft.name : 'No file chosen'}</span>
            <label className={disabled ? 'sp-btn sp-btn-disabled' : 'sp-btn'}>
              Choose file
              <input
                type="file"
                hidden
                disabled={disabled}
                onChange={handleChoose}
              />
            </label>
          </div>

          {fileError && <p className="sp-draft-error">{fileError}</p>}

          {ended && (
            <div className="sp-msg sp-msg-bad">
              <CircleX size={16} />
              <p>
                Session ended. You can no longer submit work for this session.
                Contact your instructor if you need assistance.
              </p>
            </div>
          )}

          {!ended && phase === 'sending' && (
            <p className="sp-small">Sending your file…</p>
          )}

          {!ended && phase === 'failed' && (
            <div className="sp-msg sp-msg-bad">
              <CircleX size={16} />
              <div>
                <strong>File transfer failed.</strong>
                <p>
                  The file was not stored, so nothing was submitted. Please try
                  again.
                </p>
                <button type="button" className="sp-btn" onClick={handleSubmit}>
                  Retry
                </button>
              </div>
            </div>
          )}

          {!ended && phase === 'idle' && draft && (
            <button type="button" className="sp-primary" onClick={handleSubmit}>
              Submit
            </button>
          )}
        </>
      )}

      <h2 className="sp-h2">Your submissions</h2>
      {items.length === 0 ? (
        <p className="sp-small">Nothing submitted yet.</p>
      ) : (
        <ul className="sp-list">
          {items.map((item) => (
            <li key={item.id} className="sp-item">
              <span>
                {item.fileName} <span className="sp-time">{item.time}</span>
              </span>
              <StatusChip status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default SubmitWork