import { createContext, useContext } from 'react'

export type InputLockContextValue = {
  inputLocked: boolean
  setInputLocked: (locked: boolean) => void
}

export const InputLockContext = createContext<InputLockContextValue | null>(null)

export function useInputLock(): InputLockContextValue {
  const value = useContext(InputLockContext)
  if (!value) {
    throw new Error('useInputLock must be used inside InputLockProvider')
  }
  return value
}