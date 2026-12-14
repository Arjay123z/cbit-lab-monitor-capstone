import { createContext, useContext } from 'react'
import type { Incident } from '../data/incidents'

export type NewIncident = Omit<Incident, 'id' | 'status' | 'reportedAt'>

export type IncidentContextValue = {
  incidents: Incident[]
  reportIncident: (incident: NewIncident) => void
  resolveIncident: (id: string) => void
}

export const IncidentContext = createContext<IncidentContextValue | null>(null)

export function useIncidents(): IncidentContextValue {
  const value = useContext(IncidentContext)
  if (!value) {
    throw new Error('useIncidents must be used inside IncidentProvider')
  }
  return value
}