import { useState } from 'react'
import { sessionOptions } from '../../data/events'
import SessionEvents from './SessionEvents'
import UsageHistory from './UsageHistory'
import './EventRecords.css'

type Tab = 'events' | 'usage'

function EventRecords() {
  const [tab, setTab] = useState<Tab>('events')
  const [sessionId, setSessionId] = useState(sessionOptions[0].id)
  const [viewing, setViewing] = useState(false)  

  const session =
    sessionOptions.find((s) => s.id === sessionId) ?? sessionOptions[0]

  return (
    <div className="er">
      <h1>{viewing ? 'Event details' : 'Event Records'}</h1>
      <p className="er-subtitle">
        {viewing
          ? 'One recorded event. Screen previews are not stored.'
          : 'Events of your sessions, and workstation usage history.'}
      </p>

      <div className="er-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'events'}
          className={tab === 'events' ? 'er-tab er-tab-on' : 'er-tab'}
          onClick={() => {
            setTab('events')
            setViewing(false)
          }}
        >
          Session events
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'usage'}
          className={tab === 'usage' ? 'er-tab er-tab-on' : 'er-tab'}
          onClick={() => setTab('usage')}
        >
          Workstation usage history
        </button>
      </div>

      {tab === 'events' ? (
        <>
          <div
            className="er-field er-session-field"
            hidden={viewing}
          >
            <label htmlFor="erSession">Session</label>
            <select
              id="erSession"
              className="er-input"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value)}
            >
              {sessionOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <p className="er-small">You see only your own sessions.</p>
          </div>
          <SessionEvents key={session.id} session={session} onViewing={setViewing} />
        </>
      ) : (
        <UsageHistory />
      )}
    </div>
  )
}

export default EventRecords