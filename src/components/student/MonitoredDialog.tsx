import '../ConfirmDialog.css'
import './MonitoredDialog.css'

type Props = { onClose: () => void }

const points = [
  'While you are signed in during a session, your instructor sees a preview of your screen.',
  'The applications you open are checked against the rules for that session.',
  'In sessions with website rules, websites you visit in a supported browser are checked too.',
  'Monitoring stops when you sign out or the session ends.',
  'Signing in records which account is used on this computer. It does not prove who is using it.',
]

function MonitoredDialog({ onClose }: Props) {
  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div
        className="md-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="md-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="md-title">What is monitored</h2>
        <ul>
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <button type="button" className="dialog-confirm" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  )
}

export default MonitoredDialog