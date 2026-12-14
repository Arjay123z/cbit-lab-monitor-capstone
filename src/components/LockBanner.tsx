import { Lock } from 'lucide-react'
import { useInputLock } from '../context/inputLockContext'
import './LockBanner.css'

// Shown to the instructor while student computers are locked after an examination.
function LockBanner() {
  const { inputLocked, setInputLocked } = useInputLock()

  if (!inputLocked) return null

  return (
    <div className="lb" role="status">
      <Lock size={16} />
      <p>
        The examination ended. Student computers are locked: their keyboard and mouse are
        blocked until you release them.
      </p>
      <button type="button" className="lb-btn" onClick={() => setInputLocked(false)}>
        Release computers
      </button>
    </div>
  )
}

export default LockBanner