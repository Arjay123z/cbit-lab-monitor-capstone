import type { ReactNode } from 'react'
import { IncidentContext } from './incidentContext'
import type { NewIncident } from './incidentContext'
import { initialIncidents } from '../data/incidents'
import type { Incident } from '../data/incidents'
import { usePersistentState } from '../hooks/usePersistentState'

export function IncidentProvider({ children }: { children: ReactNode }) {
  const [incidents, setIncidents] = usePersistentState<Incident[]>(
    'incidents',
    initialIncidents,
  )

  function reportIncident(incident: NewIncident) {
    setIncidents((previous) => [
      ...previous,
      {
        ...incident,
        id: `INC-${Date.now()}`,
        status: 'Open',
        reportedAt: Date.now(),
      },
    ])
  }

  function resolveIncident(id: string) {
    setIncidents((previous) =>
      previous.map((i) => (i.id === id ? { ...i, status: 'Resolved' } : i)),
    )
  }

  return (
    <IncidentContext.Provider value={{ incidents, reportIncident, resolveIncident }}>
      {children}
    </IncidentContext.Provider>
  )
}