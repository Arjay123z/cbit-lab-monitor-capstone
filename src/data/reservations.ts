export type ReservationType = 'Laboratory Activity' | 'Laboratory Examination'

export type Reservation = {
  id: string
  instructorId: string
  reservedBy: string
  className: string
  type: ReservationType
  date: string // YYYY-MM-DD
  start: string // HH:MM
  end: string // HH:MM
}

// The laboratory can be reserved between these times.
export const LAB_OPEN = '07:00'
export const LAB_CLOSE = '19:00'

export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function dayOffset(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export function findOverlap(
  reservations: Reservation[],
  date: string,
  start: string,
  end: string,
): Reservation | undefined {
  return reservations.find((r) => r.date === date && start < r.end && end > r.start)
}

function seed(
  n: number,
  offset: number,
  start: string,
  end: string,
  className: string,
  type: ReservationType,
  own: boolean,
): Reservation {
  return {
    id: `RES-S${n}`,
    instructorId: own ? 'INS-001' : 'INS-OTHER',
    reservedBy: own ? 'Instructor A' : 'Instructor B',
    className,
    type,
    date: dayOffset(offset),
    start,
    end,
  }
}

// Dates are relative to today, so the demo always has upcoming reservations.
export const initialReservations: Reservation[] = [
  seed(1, -3, '08:00', '10:00', 'Class A', 'Laboratory Activity', true),
  seed(2, 0, '13:00', '15:00', 'Class B', 'Laboratory Activity', false),
  seed(3, 1, '09:00', '10:30', 'Class A', 'Laboratory Activity', true),
  seed(4, 2, '10:30', '12:30', 'Class C', 'Laboratory Examination', false),
  seed(5, 3, '08:00', '10:00', 'Class A', 'Laboratory Examination', true),
]