import type { ReactNode } from 'react'
import { InputLockContext } from './inputLockContext'
import { STORAGE_PREFIX, usePersistentState } from '../hooks/usePersistentState'

// One shared "keyboard and mouse locked" switch for the whole app (and other tabs).
export function InputLockProvider({ children }: { children: ReactNode }) {
  const [inputLocked, setLocked] = usePersistentState<boolean>('input-locked', false)

  function setInputLocked(locked: boolean) {
    // Saved right away, so other tabs see the lock before they see the session end.
    try {
      localStorage.setItem(STORAGE_PREFIX + 'input-locked', JSON.stringify(locked))
    } catch {
      // storage blocked: the switch still works in this tab
    }
    setLocked(locked)
  }

  return (
    <InputLockContext.Provider value={{ inputLocked, setInputLocked }}>
      {children}
    </InputLockContext.Provider>
  )
}