import type { ReactNode } from 'react'
import { UnitContext } from './unitContext'
import { initialUnits } from '../data/units'
import type { Part, UnitCondition, UnitRecord } from '../data/units'
import { usePersistentState } from '../hooks/usePersistentState'

export function UnitProvider({ children }: { children: ReactNode }) {
  const [units, setUnits] = usePersistentState<UnitRecord[]>('units', initialUnits)

  function change(unitId: string, update: (unit: UnitRecord) => UnitRecord) {
    setUnits((previous) => previous.map((u) => (u.id === unitId ? update(u) : u)))
  }

  // A new failure marks the unit as needing repair, unless it is already out of service.
  function logFailure(unitId: string, part: Part, note: string) {
    change(unitId, (u) => ({
      ...u,
      condition: u.condition === 'Out of service' ? u.condition : 'Needs repair',
      failures: [
        ...u.failures,
        {
          id: `UF-${Date.now()}`,
          part,
          note,
          reportedAt: Date.now(),
          resolved: false,
        },
      ],
    }))
  }

  // When the last open failure is fixed, a unit that needed repair is Good again.
  function resolveFailure(unitId: string, failureId: string) {
    change(unitId, (u) => {
      const failures = u.failures.map((f) =>
        f.id === failureId ? { ...f, resolved: true } : f,
      )
      const open = failures.some((f) => !f.resolved)
      return {
        ...u,
        failures,
        condition: !open && u.condition === 'Needs repair' ? 'Good' : u.condition,
      }
    })
  }

  function setCondition(unitId: string, condition: UnitCondition) {
    change(unitId, (u) => ({ ...u, condition }))
  }

  return (
    <UnitContext.Provider value={{ units, logFailure, resolveFailure, setCondition }}>
      {children}
    </UnitContext.Provider>
  )
}