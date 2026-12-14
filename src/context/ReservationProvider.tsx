import type { ReactNode } from 'react'
import { ReservationContext } from './reservationContext'
import { initialReservations } from '../data/reservations'
import type { Reservation } from '../data/reservations'
import { usePersistentState } from '../hooks/usePersistentState'

export function ReservationProvider({ children }: { children: ReactNode }) {
  const [reservations, setReservations] = usePersistentState<Reservation[]>(
    'reservations',
    initialReservations,
  )

  function addReservation(reservation: Omit<Reservation, 'id'>) {
    setReservations((previous) => [
      ...previous,
      { ...reservation, id: `RES-${Date.now()}` },
    ])
  }

  function cancelReservation(id: string) {
    setReservations((previous) => previous.filter((r) => r.id !== id))
  }

  return (
    <ReservationContext.Provider value={{ reservations, addReservation, cancelReservation }}>
      {children}
    </ReservationContext.Provider>
  )
}