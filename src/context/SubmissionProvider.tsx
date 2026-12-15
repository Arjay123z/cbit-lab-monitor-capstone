import { useState } from 'react'
import type { ReactNode } from 'react'
import { SubmissionContext } from './submissionContext'
import type { Draft, SubmissionItem } from './submissionContext'
import { usePersistentState } from '../hooks/usePersistentState'

// Files handed in during the earlier session, so its report has submissions.
const seedSubmissions: SubmissionItem[] = [
  { id: 'SM-S1', studentId: 'SAMPLE-0001', fileName: 'activity0_a.py', time: '09:40', status: 'Received', sessionId: 'SES-000' },
  { id: 'SM-S2', studentId: 'SAMPLE-0002', fileName: 'activity0_b.py', time: '09:52', status: 'Received', sessionId: 'SES-000' },
  { id: 'SM-S3', studentId: 'SAMPLE-0004', fileName: 'activity0_d.py', time: '09:47', status: 'Received', sessionId: 'SES-000' },
]

export function SubmissionProvider({ children }: { children: ReactNode }) {
  const [submissions, setSubmissions] = usePersistentState<SubmissionItem[]>('submissions', seedSubmissions)
  const [draft, setDraft] = useState<Draft | null>(null)

  function addSubmission(item: Omit<SubmissionItem, 'id'>) {
    setSubmissions((current) => [
      ...current,
      { ...item, id: `SM-${current.length + 1}` },
    ])
  }

  return (
    <SubmissionContext.Provider
      value={{ submissions, draft, setDraft, addSubmission }}
    >
      {children}
    </SubmissionContext.Provider>
  )
}