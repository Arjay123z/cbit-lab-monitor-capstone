import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { useReservations } from '../../context/reservationContext'
import { useLab } from '../../context/labContext'
import { getSessionId } from '../../services/sessions'
import { findInstructor } from '../../data/instructor'
import {
  LAB_CLOSE,
  LAB_OPEN,
  findOverlap,
  toDateKey,
} from '../../data/reservations'
import type { Reservation, ReservationType } from '../../data/reservations'
import ConfirmDialog from '../../components/ConfirmDialog'
import Toast from '../../components/Toast'
import './Schedule.css'

function formatDay(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
}

function Schedule() {
  const { reservations, addReservation, cancelReservation } = useReservations()
  const { classes, selectedClass } = useLab()
  const instructorId = getSessionId() ?? ''
  const instructorName = findInstructor(instructorId)?.fullName ?? 'Unknown instructor'
  const myClasses = classes.filter((c) => c.instructorId === instructorId)
  const today = toDateKey(new Date())

  const [className, setClassName] = useState(selectedClass?.name ?? myClasses[0]?.name ?? '')
  const [type, setType] = useState<ReservationType>('Laboratory Activity')
  const [date, setDate] = useState(today)
  const [start, setStart] = useState('09:00')
  const [end, setEnd] = useState('11:00')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [cancelling, setCancelling] = useState<Reservation | null>(null)

  function handleReserve() {
    if (!className) return setError('Choose a class.')
    if (!date) return setError('Choose a date.')
    if (date < today) return setError('Choose today or a later date.')
    if (!start || !end) return setError('Choose a start and an end time.')
    if (end <= start) return setError('The end time must be after the start time.')
    if (start < LAB_OPEN || end > LAB_CLOSE) {
      return setError(`The laboratory can be reserved from ${LAB_OPEN} to ${LAB_CLOSE}.`)
    }
    const clash = findOverlap(reservations, date, start, end)
    if (clash) {
      return setError(
        `The laboratory is already reserved by ${clash.className} (${clash.reservedBy}) from ${clash.start} to ${clash.end}.`,
      )
    }
    addReservation({ instructorId, reservedBy: instructorName, className, type, date, start, end })
    setError('')
    setToast('Reservation added.')
  }

  const sorted = [...reservations].sort((a, b) =>
    `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`),
  )
  const upcoming = sorted.filter((r) => r.date >= today)
  const past = sorted.filter((r) => r.date < today).reverse()
  const days = [...new Set(upcoming.map((r) => r.date))]

  function row(r: Reservation) {
    return (
      <li key={r.id} className="sc-item">
        <div>
          <strong>
            {r.start} to {r.end}
          </strong>
          <span className="sc-class">{r.className}</span>
          <span className="sc-type">
            {r.type === 'Laboratory Examination' ? 'Examination' : 'Activity'}
          </span>
          <p className="sc-by">Reserved by {r.reservedBy}</p>
        </div>
        {r.instructorId === instructorId && (
          <button type="button" className="sc-small" onClick={() => setCancelling(r)}>
            Cancel
          </button>
        )}
      </li>
    )
  }

  return (
    <div className="sc">
      <h1>Laboratory Schedule</h1>
      <p className="sc-subtitle">Reserve the laboratory for a class. Reservations cannot overlap.</p>

      <div className="sc-panel">
        <h2>Reserve the laboratory</h2>
        {myClasses.length === 0 ? (
          <p className="sc-muted">Create a class first, then reserve the laboratory for it.</p>
        ) : (
          <div className="sc-form">
            <div className="sc-field">
              <label htmlFor="scClass">Class</label>
              <select
                id="scClass"
                className="sc-input"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
              >
                {myClasses.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="sc-field">
              <label htmlFor="scType">Type</label>
              <select
                id="scType"
                className="sc-input"
                value={type}
                onChange={(e) => setType(e.target.value as ReservationType)}
              >
                <option>Laboratory Activity</option>
                <option>Laboratory Examination</option>
              </select>
            </div>
            <div className="sc-field">
              <label htmlFor="scDate">Date</label>
              <input
                id="scDate"
                type="date"
                className="sc-input"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="sc-field">
              <label htmlFor="scStart">Start</label>
              <input
                id="scStart"
                type="time"
                className="sc-input"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>
            <div className="sc-field">
              <label htmlFor="scEnd">End</label>
              <input
                id="scEnd"
                type="time"
                className="sc-input"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </div>
            <button type="button" className="sc-primary" onClick={handleReserve}>
              <CalendarPlus size={16} /> Reserve
            </button>
          </div>
        )}
        {error && (
          <p className="sc-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="sc-panel">
        <h2>Upcoming</h2>
        {days.length === 0 ? (
          <p className="sc-muted">No upcoming reservations.</p>
        ) : (
          days.map((day) => (
            <div key={day} className="sc-day">
              <h3>
                {formatDay(day)}
                {day === today && <span className="sc-today">Today</span>}
              </h3>
              <ul className="sc-list">
                {upcoming.filter((r) => r.date === day).map((r) => row(r))}
              </ul>
            </div>
          ))
        )}
      </div>

      {past.length > 0 && (
        <div className="sc-panel">
          <h2>Past</h2>
          <ul className="sc-list">
            {past.map((r) => (
              <li key={r.id} className="sc-item">
                <div>
                  <strong>
                    {formatDay(r.date)}, {r.start} to {r.end}
                  </strong>
                  <span className="sc-class">{r.className}</span>
                  <p className="sc-by">Reserved by {r.reservedBy}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this reservation?"
          message={`${cancelling.className}, ${formatDay(cancelling.date)}, ${cancelling.start} to ${cancelling.end}. The laboratory becomes free for other classes.`}
          confirmLabel="Cancel reservation"
          onConfirm={() => {
            cancelReservation(cancelling.id)
            setCancelling(null)
            setToast('Reservation cancelled.')
          }}
          onCancel={() => setCancelling(null)}
        />
      )}
      {toast && <Toast message={toast} onDone={() => setToast('')} />}
    </div>
  )
}

export default Schedule