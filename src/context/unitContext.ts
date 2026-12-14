import { createContext, useContext } from 'react'
import type { Part, UnitCondition, UnitRecord } from '../data/units'

export type UnitContextValue = {
  units: UnitRecord[]
  logFailure: (unitId: string, part: Part, note: string) => void
  resolveFailure: (unitId: string, failureId: string) => void
  setCondition: (unitId: string, condition: UnitCondition) => void
}

export const UnitContext = createContext<UnitContextValue | null>(null)

export function useUnits(): UnitContextValue {
  const value = useContext(UnitContext)
  if (!value) {
    throw new Error('useUnits must be used inside UnitProvider')
  }
  return value
}