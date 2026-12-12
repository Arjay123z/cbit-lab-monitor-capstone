import { MonitorOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import './StudentPages.css'

function NoActiveSession() {
  const navigate = useNavigate()

  return (
    <div className="sp-card">
      <MonitorOff size={36} className="sp-icon" />
      <h1>No active session</h1>
      <p>
        Your instructor has not started a session. Nothing on this computer is
        captured or monitored.
      </p>
      <button
        type="button"
        className="sp-primary sp-go"
        onClick={() => navigate('/student/sign-in')}
      >
        Sign in
      </button>
    </div>
  )
}

export default NoActiveSession