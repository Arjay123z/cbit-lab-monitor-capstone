import { Navigate } from 'react-router-dom'
import { CircleCheck, Clock, Info } from 'lucide-react'
import { useSession } from '../../context/sessionContext'
import { useStudent } from '../../context/studentContext'
import { usePersistentState } from '../../hooks/usePersistentState'
import './StudentPages.css'

function TimeUp() {
  const { session } = useSession()
  const { student } = useStudent()
  const [results] = usePersistentState<Record<string, string | null>>('time-up', {})

  if (!student) return <Navigate to="/student" replace />

  // The file that was submitted when the time ran out, if there was one.
  const key = session ? `${session.id}:${student.id}` : `last:${student.id}`
  const file = results[key] ?? null

  return (
    <div className="sp-card">
      <Clock size={36} className="sp-icon" />
      <h1>Time is up</h1>
      <p>
        The time limit set by your instructor has ended. You can no longer work in this
        session.
      </p>

      {file ? (
        <div className="sp-msg sp-msg-ok">
          <CircleCheck size={16} />
          <div>
            <strong>Your work was submitted automatically</strong>
            <p>{file}</p>
          </div>
        </div>
      ) : (
        <div className="sp-msg sp-msg-bad">
          <Info size={16} />
          <div>
            <strong>No file was ready to submit</strong>
            <p>Ask your instructor if you need help.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default TimeUp