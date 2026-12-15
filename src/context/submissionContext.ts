import { createContext, useContext } from 'react'

export type SubmissionStatus = 'Failed' | 'Received'

export type SubmissionItem = {
  id: string
  studentId: string
  fileName: string
  time: string
  status: SubmissionStatus
  sessionId?: string
}

export type Draft = {
  name: string
  chosenAt: string
}

export type SubmissionContextValue = {
  submissions: SubmissionItem[]
  draft: Draft | null
  setDraft: (draft: Draft | null) => void
  addSubmission: (item: Omit<SubmissionItem, 'id'>) => void
}

export const SubmissionContext = createContext<SubmissionContextValue | null>(
  null,
)

export function useSubmissions(): SubmissionContextValue {
  const value = useContext(SubmissionContext)
  if (!value) {
    throw new Error('useSubmissions must be used inside SubmissionProvider')
  }
  return value
}