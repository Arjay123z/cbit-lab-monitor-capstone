import { useState } from 'react'
import { eventRecords } from '../../data/events'
import type { SessionOption } from '../../data/events'

type Props = {
  session: SessionOption
  onViewing: (viewing: boolean) => void
}

function SessionEvents({ session, onViewing }: Props) {
  const [selectedId, setSelectedId] = useState('')

  const events = eventRecords.filter((e) => e.sessionId === session.id)
  const selected = events.find((e) => e.id === selectedId) ?? null

  if (events.length === 0) {
    return (
      <div className="er-empty">
        <h2>No events recorded</h2>
        <p>No events were recorded for this session.</p>
      </div>
    )
  }

  if (selected) {
    return (
      <div className="er-detail-view">
        <button
          type="button"
          className="er-btn er-back"
          onClick={() => {
            setSelectedId('')
            onViewing(false)
          }}
        >
          Back to events
        </button>

        <section className="er-side er-detail-card">
          <h3>Event details</h3>
          <dl className="er-facts">
            <div>
              <dt>Event type</dt>
              <dd>{selected.label}</dd>
            </div>
            <div>
              <dt>Detected</dt>
              <dd>{selected.detected}</dd>
            </div>
            <div>
              <dt>Recorded by server</dt>
              <dd>{selected.recorded ?? 'Unavailable'}</dd>
            </div>
            <div>
              <dt>Session</dt>
              <dd>{session.name}</dd>
            </div>
            <div>
              <dt>Workstation</dt>
              <dd>{selected.workstation ?? 'Unavailable'}</dd>
            </div>
            <div>
              <dt>Student</dt>
              <dd>{selected.student ?? 'Unavailable'}</dd>
            </div>
            <div>
              <dt>Details</dt>
              <dd>{selected.details ?? 'Unavailable'}</dd>
            </div>
            <div>
              <dt>Screen at that time</dt>
              <dd>Unavailable</dd>
            </div>
          </dl>
          <p className="er-small">
            Screen previews are not stored. Fields with no data read
            “Unavailable”. Nothing is filled in.
          </p>
        </section>
      </div>
    )
  }

  return (
    <div className="er-table-wrap">
      <table className="er-table">
        <thead>
          <tr>
            <th>Detected</th>
            <th>Workstation</th>
            <th>Student</th>
            <th>Event</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {events.map((e) => (
            <tr key={e.id}>
              <td>{e.detected}</td>
              <td>{e.workstation ?? '—'}</td>
              <td>{e.student ?? '—'}</td>
              <td>{e.label}</td>
              <td>
                <button
                  type="button"
                  className="er-btn er-btn-small"
                  onClick={() => {
                    setSelectedId(e.id)
                    onViewing(true)
                  }}
                >
                  Details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default SessionEvents