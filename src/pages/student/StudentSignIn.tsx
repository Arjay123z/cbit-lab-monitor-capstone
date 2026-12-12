import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CircleCheck, CircleX, TriangleAlert } from 'lucide-react'
import { useStudent } from '../../context/studentContext'
import MonitoredDialog from '../../components/student/MonitoredDialog'
import './StudentPages.css'

type SignedOutState = {
  signedOut?: boolean
  unsynced?: number
} | null

function StudentSignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useStudent()
  const [studentId, setStudentId] = useState('')
  const [error, setError] = useState('')
  const [showInfo, setShowInfo] = useState(false)

  const state = location.state as SignedOutState
  const signedOut = state?.signedOut === true
  const unsynced = state?.unsynced ?? 0
  const one = unsynced === 1

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (!studentId.trim()) {
      setError('Enter your student ID.')
      return
    }

    const message = signIn(studentId)
    if (message) {
      setError(message)
      return
    }

    setError('')
    navigate('/student/materials')
  }

  return (
    <form className="sp-card" onSubmit={handleSubmit} noValidate>
      <h1>Sign in</h1>

      {signedOut ? (
        <div className="sp-msg sp-msg-ok">
          <CircleCheck size={16} />
          <div>
            <strong>You signed out</strong>
            <p>
              You are signed out of this computer, and monitoring has stopped.{' '}
              {unsynced > 0
                ? `${one ? 'One file is' : `${unsynced} files are`} still waiting to sync. ${one ? 'It stays' : 'They stay'} on this computer, locked to your account, and the next student cannot open ${one ? 'it' : 'them'}. ${one ? 'It syncs' : 'They sync'} when you sign in again or the connection returns.`
                : 'Sign in again to get your materials or to submit your work.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="sp-warn">
          <TriangleAlert size={16} />
          <div>
            <strong>Monitoring starts when you sign in</strong>
                       <p>
              Your instructor can see your screen and the apps you open while
              you are signed in during a session.
            </p>
            <button
              type="button"
              className="sp-link"
              onClick={() => setShowInfo(true)}
            >
              What is monitored?
            </button>
          </div>
        </div>
      )}
      
      {showInfo && <MonitoredDialog onClose={() => setShowInfo(false)} />}

      <label htmlFor="studentId">Student ID</label>
      <input
        id="studentId"
        className={error ? 'sp-input sp-input-error' : 'sp-input'}
        placeholder="Enter your student ID"
        value={studentId}
        onChange={(e) => setStudentId(e.target.value)}
      />

      {error && (
        <p className="sp-field-error" role="alert">
          <CircleX size={14} />
          <span>{error}</span>
        </p>
      )}

      <button type="submit" className="sp-primary">
        Sign in
      </button>

      {!signedOut && (
        <p className="sp-small">
          You need to sign in to get your materials and to submit your work.
        </p>
      )}
      {(!signedOut || unsynced > 0) && (
        <p className="sp-small">
          Files saved on this computer by another student stay private to that
          student.
        </p>
      )}
    </form>
  )
}

export default StudentSignIn