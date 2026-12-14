import { createContext, useContext } from 'react'
import type { Reservation } from '../data/reservations'

export type ReservationContextValue = {
  reservations: Reservation[]
  addReservation: (reservation: Omit<Reservation, 'id'>) => void
  cancelReservation: (id: string) => void
}

export const ReservationContext = createContext<ReservationContextValue | null>(null)

export function useReservations(): ReservationContextValue {
  const value = useContext(ReservationContext)
  if (!value) {
    throw new Error('useReservations must be used inside ReservationProvider')
  }
  return value
}