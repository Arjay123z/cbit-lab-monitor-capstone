import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { CircleCheck, Info, Lock } from 'lucide-react'
import { useSession } from '../../context/sessionContext'
import { useStudent } from '../../context/studentContext'
import { useSubmissions } from '../../context/submissionContext'
import { useInputLock } from '../../context/inputLockContext'
import { usePersistentState } from '../../hooks/usePersistentState'
import './Locked.css'

// Everything the student could do with the keyboard or the mouse is blocked here.
const BLOCKED = [
  'keydown',
  'keyup',
  'keypress',
  'mousedown',
  'mouseup',
  'click',
  'dblclick',
  'contextmenu',
  'wheel',
  'touchstart',
]

function Locked() {
  const { session } = useSession()
  const { student } = useStudent()
  const { submissions } = useSubmissions()
  const { setInputLocked } = useInputLock()
  const [results] = usePersistentState<Record<string, string | null>>('time-up', {})

  useEffect(() => {
    function block(event: Event) {
      const target = event.target as Element | null
      // The prototype demo button is the only thing that still works.
      if (target?.closest?.('[data-allow]')) return
      event.preventDefault()
      event.stopPropagation()
    }
    const options = { capture: true, passive: false }
    BLOCKED.forEach((name) => window.addEventListener(name, block, options))
    return () =>
      BLOCKED.forEach((name) => window.removeEventListener(name, block, options))
  }, [])

  if (!student) return <Navigate to="/student" replace />

  const key = session ? `${session.id}:${student.id}` : `last:${student.id}`
  const mine = submissions.filter(
    (s) => s.studentId === student.id && s.status === 'Received',
  )
  const file = results[key] ?? mine[mine.length - 1]?.fileName ?? null

  return (
    <div className="lk" role="alertdialog" aria-label="Computer locked">
      <div className="lk-card">
        <Lock size={40} className="lk-icon" />
        <h1>Examination ended</h1>
        <p className="lk-lead">The keyboard and mouse are locked on this computer.</p>

        {file ? (
          <div className="lk-msg lk-ok">
            <CircleCheck size={16} />
            <p>Your work was submitted: {file}</p>
          </div>
        ) : (
          <div className="lk-msg">
            <Info size={16} />
            <p>No file was submitted. Ask your instructor if you need help.</p>
          </div>
        )}

        <p className="lk-small">
          Your instructor will release this computer. Please do not touch it until then.
        </p>

        <button
          type="button"
          className="lk-demo"
          data-allow
          onClick={() => setInputLocked(false)}
        >
          Prototype demo: the instructor releases this computer
        </button>
      </div>
    </div>
  )
}

export default Locked