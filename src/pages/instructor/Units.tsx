import { useState } from 'react'
import { ArrowLeft, Wrench } from 'lucide-react'
import { useUnits } from '../../context/unitContext'
import { workstations } from '../../data/workstations'
import { CONDITIONS, PARTS } from '../../data/units'
import type { Part, UnitCondition, UnitRecord } from '../../data/units'
import Toast from '../../components/Toast'
import './Units.css'

const CHIP: Record<UnitCondition, string> = {
  Good: 'un-chip un-good',
  'Needs repair': 'un-chip un-repair',
  'Out of service': 'un-chip un-out',
}

function formatDate(ms: number) {
  return new Date(ms).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function liveStatus(id: string) {
  const w = workstations.find((x) => x.id === id)
  if (!w) return 'Unknown'
  if (w.status === 'disconnected') return 'Offline'
  return w.studentName ? `In use (${w.studentName})` : 'Online, free'
}

function Units() {
  const { units, logFailure, resolveFailure, setCondition } = useUnits()
  const [openId, setOpenId] = useState<string | null>(null)
  const [part, setPart] = useState<Part>('Mouse')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const open: UnitRecord | undefined = units.find((u) => u.id === openId)
  const count = (c: UnitCondition) => units.filter((u) => u.condition === c).length

  function handleLog() {
    if (!open) return
    if (!note.trim()) {
      setError('Describe what went wrong.')
      return
    }
    logFailure(open.id, part, note.trim())
    setNote('')
    setError('')
    setToast('Failure logged.')
  }

  if (open) {
    const failures = [...open.failures].reverse()
    return (
      <div className="un">
        <button type="button" className="un-back" onClick={() => setOpenId(null)}>
          <ArrowLeft size={16} /> Back to units
        </button>
        <h1>{open.id}</h1>
        <p className="un-subtitle">
          {open.specs}. Now: {liveStatus(open.id)}.
        </p>

        <div className="un-panel">
          <label htmlFor="unCondition">Condition</label>
          <select
            id="unCondition"
            className="un-select"
            value={open.condition}
            onChange={(e) => {
              setCondition(open.id, e.target.value as UnitCondition)
              setToast('Change saved.')
            }}
          >
            {CONDITIONS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="un-panel">
          <h2>Log a hardware failure</h2>
          <div className="un-form">
            <div className="un-field">
              <label htmlFor="unPart">Part</label>
              <select
                id="unPart"
                className="un-select"
                value={part}
                onChange={(e) => setPart(e.target.value as Part)}
              >
                {PARTS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="un-field un-grow">
              <label htmlFor="unNote">What went wrong</label>
              <input
                id="unNote"
                className={error ? 'un-input un-input-error' : 'un-input'}
                value={note}
                placeholder="Example: mouse stopped responding"
                onChange={(e) => setNote(e.target.value)}
              />
              {error && <p className="un-error">{error}</p>}
            </div>
            <button type="button" className="un-primary" onClick={handleLog}>
              <Wrench size={16} /> Log failure
            </button>
          </div>
        </div>

        <div className="un-panel">
          <h2>Failure history</h2>
          {failures.length === 0 ? (
            <p className="un-muted">No failures recorded for this unit.</p>
          ) : (
            <table className="un-table">
              <thead>
                <tr>
                  <th>Reported</th>
                  <th>Part</th>
                  <th>What went wrong</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {failures.map((f) => (
                  <tr key={f.id}>
                    <td>{formatDate(f.reportedAt)}</td>
                    <td>{f.part}</td>
                    <td>{f.note}</td>
                    <td>
                      <span className={f.resolved ? 'un-chip un-good' : 'un-chip un-repair'}>
                        {f.resolved ? 'Fixed' : 'Open'}
                      </span>
                    </td>
                    <td>
                      {!f.resolved && (
                        <button
                          type="button"
                          className="un-small"
                          onClick={() => {
                            resolveFailure(open.id, f.id)
                            setToast('Marked as fixed.')
                          }}
                        >
                          Mark as fixed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        {toast && <Toast message={toast} onDone={() => setToast('')} />}
      </div>
    )
  }

  return (
    <div className="un">
      <h1>Computer Units</h1>
      <p className="un-subtitle">
        The status and hardware record of each computer in the laboratory.
      </p>

      <div className="un-summary">
        <span className="un-chip un-good">Good: {count('Good')}</span>
        <span className="un-chip un-repair">Needs repair: {count('Needs repair')}</span>
        <span className="un-chip un-out">Out of service: {count('Out of service')}</span>
      </div>

      <div className="un-table-wrap">
        <table className="un-table">
          <thead>
            <tr>
              <th>Unit</th>
              <th>Status now</th>
              <th>Condition</th>
              <th>Failures</th>
              <th>Last failure</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {units.map((u) => {
              const last = u.failures[u.failures.length - 1]
              return (
                <tr key={u.id}>
                  <td>
                    <strong>{u.id}</strong>
                  </td>
                  <td>{liveStatus(u.id)}</td>
                  <td>
                    <span className={CHIP[u.condition]}>{u.condition}</span>
                  </td>
                  <td>{u.failures.length}</td>
                  <td>{last ? `${last.part}, ${formatDate(last.reportedAt)}` : '—'}</td>
                  <td>
                    <button type="button" className="un-small" onClick={() => setOpenId(u.id)}>
                      View record
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  )
}

export default Units