import { CircleCheck, Monitor, MonitorOff, TriangleAlert } from 'lucide-react'
import type { Workstation } from '../data/workstations'
import './WorkstationCard.css'

type Props = {
  workstation: Workstation
  unknown?: boolean
  compact?: boolean
  onOpen?: (workstation: Workstation) => void
}
function previewClass(app: string | null) {
  if (app === 'code.exe' || app === 'game.exe') return 'preview-dark'
  if (app === 'excel.exe') return 'preview-green'
  return 'preview-light'
}

function WorkstationCard({ workstation: w, unknown = false, compact = false, onOpen }: Props) {
  if (unknown) {
    return (
      <div className="ws-card ws-unknown">
        <div className="ws-unknown-head">
          <strong>{w.id}</strong>
          <span>Status unknown</span>
        </div>
        <p className="ws-unknown-student">
          {w.studentName} <span>{w.studentNumber}</span>
        </p>
        <div className="ws-placeholder">
          <MonitorOff size={18} />
          <span>Preview unavailable</span>
        </div>
      </div>
    )
  }

  const disconnected = w.status === 'disconnected'

  let cardClass = 'ws-card ws-ok'
  if (disconnected) cardClass = 'ws-card ws-disconnected'
  else if (w.ruleConflict) cardClass = 'ws-card ws-conflict'

  return (
    <div className={cardClass}>
       <div className="ws-head">
        <strong>{w.id}</strong>
        {disconnected ? (
          <span className="ws-badge ws-badge-off">
            <MonitorOff size={13} /> Offline
          </span>
        ) : w.ruleConflict ? (
          <span className="ws-badge ws-badge-warn">
            <TriangleAlert size={13} /> Violation
          </span>
        ) : !w.studentName ? (
          <span className="ws-badge ws-badge-none">
            <Monitor size={13} /> No student
          </span>
        ) : (
          <span className="ws-badge ws-badge-on">
            <CircleCheck size={13} /> Online
          </span>
        )}
      </div>

      {w.studentName ? (
        <div className="ws-student">
          <span className="ws-avatar">{w.studentName.slice(-1)}</span>
          <div>
            <p>{w.studentName}</p>
            <small>{w.studentNumber}</small>
          </div>
        </div>
      ) : (
        <p className="ws-nostudent">No student signed in</p>
      )}

      {disconnected && !compact && (
        <div className="ws-placeholder">
          <MonitorOff size={18} />
          <span>Offline</span>
        </div>
      )}

      {!disconnected && !w.studentName && !compact && (
        <>
          <div className="ws-placeholder">
            <Monitor size={18} />
            <span>Waiting for a student to sign in</span>
          </div>
          <p className="ws-active">Connected</p>
        </>
      )}

      {!disconnected && w.studentName && (
        <>
          {!compact && (
            <button
              type="button"
              className="ws-preview-btn"
              aria-label={`Enlarge preview of ${w.id}`}
              onClick={() => onOpen?.(w)}
            >
              <span className={`ws-preview ${previewClass(w.activeApp ?? '')}`} />
            </button>
          )}
          <p className={w.ruleConflict ? 'ws-active ws-active-warn' : 'ws-active'}>
            {w.ruleConflict
              ? `Blocked app: ${w.activeApp ?? 'None'}`
              : `Active: ${w.activeApp ?? 'None'}`}
          </p>
        </>
      )}
    </div>
  )
}

export default WorkstationCard