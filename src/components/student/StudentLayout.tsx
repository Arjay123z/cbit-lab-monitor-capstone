import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { FileText, Flag, Monitor, MonitorOff, RefreshCw, Upload, Clock, } from 'lucide-react'
import { useAutosave } from '../../context/autosaveContext'
import { useSession } from '../../context/sessionContext'
import { useStudent } from '../../context/studentContext'
import { THIS_WORKSTATION } from '../../data/studentClient'
import { isUnsynced } from '../../data/savedFiles'
import { usePersistentState } from '../../hooks/usePersistentState'
import SignOutDialog from './SignOutDialog'
import { useSubmissions } from '../../context/submissionContext'
import { useSessionTimer } from '../../hooks/useSessionTimer'
import { formatRemaining, nowTime } from '../../utils/time'
import { useInputLock } from '../../context/inputLockContext'
import './StudentLayout.css'

const links = [
  { to: '/student/materials', label: 'Materials', icon: FileText },
  { to: '/student/submit', label: 'Submit your work', icon: Upload },
  { to: '/student/autosave', label: 'Auto-save', icon: RefreshCw },
  { to: '/student/report', label: 'Report a problem', icon: Flag },
]

function StudentLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { session } = useSession()
  const isExam = session?.type === 'Laboratory Examination'
  const frozen =
    isExam || pathname === '/student/freeze' || pathname === '/student/exam'
  const { student, signOut } = useStudent()
  const { files, syncAll } = useAutosave()
  const [confirming, setConfirming] = useState(false)
  const [lost] = usePersistentState('connection-lost', false)
  const prevLost = useRef(lost)
  const { inputLocked, setInputLocked } = useInputLock()

  const { draft, addSubmission } = useSubmissions()
  const [results, setResults] = usePersistentState<Record<string, string | null>>('time-up', {})

  // When the time limit ends, the student's work is submitted automatically.
  function handleExpire() {
    if (!student || !session) return
    const key = `${session.id}:${student.id}`
    if (key in results) return
    const saved = files.filter((f) => f.studentId === student.id)
    const fileName = draft?.name ?? saved[saved.length - 1]?.name ?? null
    setResults((previous) => ({
      ...previous,
      [key]: fileName,
      [`last:${student.id}`]: fileName,
    }))
    if (fileName) {
      addSubmission({ studentId: student.id, fileName, time: nowTime(), status: 'Received' })
    }
    // When an examination runs out of time, the keyboard and mouse are locked.
    if (isExam) setInputLocked(true)
  }
  const { remainingMs } = useSessionTimer(session, handleExpire)
  const expired = remainingMs === 0
  // Follow the instructor's "connection loss" switch, only when it changes.
  useEffect(() => {
    if (prevLost.current === lost) return
    prevLost.current = lost
    if (!student) return
    navigate(lost ? '/student/server-unavailable' : '/student/reconnected')
  }, [lost, student, navigate])

  // When the running session is an examination, go to Freeze mode.
  useEffect(() => {
    if (student && isExam && !expired && pathname === '/student/materials') {
      navigate('/student/freeze', { replace: true })
    }
  }, [student, isExam, expired, pathname, navigate])

  // After an examination the computer is locked. After any other time limit,
  // the workspace is closed and only the Time is up page is shown.
  useEffect(() => {
    if (!student) return
    if (inputLocked) {
      if (pathname !== '/student/locked') navigate('/student/locked', { replace: true })
    } else if (expired) {
      if (pathname !== '/student/time-up') navigate('/student/time-up', { replace: true })
    } else if (pathname === '/student/locked') {
      navigate('/student', { replace: true })
    }
  }, [student, inputLocked, expired, pathname, navigate])

  const monitoring = student !== null && session !== null
  const unsynced = student
    ? files.filter((f) => f.studentId === student.id && isUnsynced(f))
    : []

  function finishSignOut(unsyncedCount: number) {
    signOut()
    setConfirming(false)
    navigate('/student', {
      state: { signedOut: true, unsynced: unsyncedCount },
    })
  }

  function handleSyncNow() {
    if (student) syncAll(student.id)
    finishSignOut(0)
  }

  return (
    <div className="sc">
      <header className="sc-top">
        <span>
          CBIT Computer Laboratory – Student Client ({THIS_WORKSTATION})
        </span>
        {student && remainingMs !== null && (
          <span className={remainingMs <= 60000 ? 'sc-chip sc-chip-urgent' : 'sc-chip sc-chip-time'}>
            <Clock size={13} />{' '}
            {remainingMs === 0 ? 'Time is up' : `Time left ${formatRemaining(remainingMs)}`}
          </span>
        )}
        {monitoring ? (
          <span className="sc-chip sc-chip-on">
            <Monitor size={13} /> Monitoring active
          </span>
        ) : (
          <span className="sc-chip sc-chip-off">
            <MonitorOff size={13} /> Not monitoring
          </span>
        )}
      </header>

      <div className="sc-body">
        <aside className="sc-side">
          <div>
            <img className="sc-seal" src="/seal.png" alt="MSU-Naawan seal" />
            <h1>Computer Laboratory</h1>
            <p>College of Business and Information Technology</p>

            {student ? (
              <>
                <p className="sc-student-name">{student.name}</p>
                <p className="sc-student-id">{student.id}</p>

                <nav className="sc-nav">
                  {links.map((link) => {
                    const examLink = frozen && link.to === '/student/materials'
                    return (
                      <NavLink
                        key={link.to}
                        to={examLink ? '/student/exam' : link.to}
                        className={({ isActive }) =>
                          isActive ? 'sc-link sc-link-on' : 'sc-link'
                        }
                      >
                        <link.icon size={18} />
                        {examLink ? 'Examination workspace' : link.label}
                      </NavLink>
                    )
                  })}
                </nav>

                <button
                  type="button"
                  className="sc-demo-link"
                  onClick={() => navigate('/student/sign-in')}
                >
                  Prototype demo: try another student ID
                </button>
                <button
                  type="button"
                  className="sc-demo-link"
                  onClick={() => navigate('/student/desktop')}
                >
                  Prototype demo: monitoring screens
                </button>
              </>
            ) : (
              <p>Sign in with your student ID when a session is active.</p>
            )}
          </div>

          <div className="sc-bottom">
            {student && (
              <button
                type="button"
                className="sc-signout"
                onClick={() => setConfirming(true)}
              >
                Sign out
              </button>
            )}
            <button
              type="button"
              className="sc-demo-link sc-demo-bottom"
              onClick={() => navigate('/instructor/dashboard')}
            >
              Prototype demo: back to instructor view
            </button>
            <p className="sc-help">Need help? Ask your instructor.</p>
          </div>
        </aside>

        <main className="sc-main">
          <Outlet />
        </main>
      </div>

      {confirming && (
        <SignOutDialog
          files={unsynced}
          onCancel={() => setConfirming(false)}
          onSignOut={() => finishSignOut(unsynced.length)}
          onSyncNow={handleSyncNow}
        />
      )}
    </div>
  )
}

export default StudentLayout