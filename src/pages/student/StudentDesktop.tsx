import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Monitor, TriangleAlert, X } from 'lucide-react'
import { useConflicts } from '../../context/conflictContext'
import { useRules } from '../../context/rulesContext'
import { useSession } from '../../context/sessionContext'
import { useStudent } from '../../context/studentContext'
import { ruleKeyFor } from '../../data/rules'
import { THIS_WORKSTATION } from '../../data/studentClient'
import { nowTime } from '../../utils/time'
import './StudentDesktop.css'

type Popup = 'warning' | 'blocked' | null

const apps = [
  { label: 'Editor', exe: 'code.exe', color: '#3a4f78' },
  { label: 'Notes', exe: 'notepad.exe', color: '#8fa3c7' },
  { label: 'Documents', exe: 'winword.exe', color: '#C49A3A' },
  { label: 'Browser', exe: 'chrome.exe', color: '#5b7099' },
  { label: 'Game', exe: 'game.exe', color: '#8a94a8' },
  { label: 'Chat', exe: 'chat-app.exe', color: '#dde4f1' },
]

function StudentDesktop() {
  const navigate = useNavigate()
  const { session } = useSession()
  const { student } = useStudent()
  const { rules } = useRules()
  const { conflicts, addConflict, updateConflict } = useConflicts()
  const [openApp, setOpenApp] = useState<string | null>(null)
  const [popup, setPopup] = useState<Popup>(null)
  const [blockedApp, setBlockedApp] = useState('game.exe')

  const warned = student
    ? conflicts.find(
        (c) =>
          c.studentId === student.id &&
          c.response === 'warned' &&
          !c.warningSeen,
      )
    : undefined

  const closing = student
    ? conflicts.find(
        (c) =>
          c.studentId === student.id && c.response === 'closure' && !c.result,
      )
    : undefined
  const closingId = closing?.id
  const closingApp = closing?.application

  // The instructor asked to close an app: close it and report the result.
  useEffect(() => {
    if (!closingId) return
    const timer = window.setTimeout(() => {
      setOpenApp((current) => (current === closingApp ? null : current))
      updateConflict(closingId, { result: 'closed' })
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [closingId, closingApp, updateConflict])

  const shown: Popup = popup ?? (warned ? 'warning' : null)
  const popupApp =
    popup === 'blocked'
      ? blockedApp
      : popup === null && warned
        ? warned.application
        : 'game.exe'

  function handleOk() {
    if (popup) {
      setPopup(null)
      return
    }
    if (warned) updateConflict(warned.id, { warningSeen: true })
  }

  function openExe(exe: string) {
    const set = session ? rules[ruleKeyFor(session.type)] : null
    const violates = set
      ? set.mode === 'blocklist'
        ? set.apps.includes(exe)
        : !set.apps.includes(exe)
      : false

    if (violates && session?.type === 'Laboratory Examination') {
      setBlockedApp(exe)
      setPopup('blocked')
      return
    }

    setOpenApp(exe)

    if (violates && set && student) {
      const already = conflicts.some(
        (c) =>
          c.studentId === student.id &&
          c.application === exe &&
          c.status === 'pending',
      )
      if (!already) {
        addConflict({
          workstation: THIS_WORKSTATION,
          student: student.name,
          studentId: student.id,
          application: exe,
          rule: `${set.mode === 'blocklist' ? 'Blocklist' : 'Allowlist'}: ${exe}`,
          time: nowTime(),
          sessionId: session?.id,
        })
      }
    }
  }

  return (
    <div className="dk">
      <span className="dk-chip">
        <Monitor size={12} /> Monitoring active
      </span>

      <div className="dk-icons">
        {apps.map((app) => (
          <button
            key={app.exe}
            type="button"
            className="dk-icon"
            onClick={() => openExe(app.exe)}
          >
            <span style={{ background: app.color }} />
            {app.label}
            <small>{app.exe}</small>
          </button>
        ))}
      </div>

      <p className="dk-hint">
        Click an app to open it.
        {!student && ' Sign in on the student client first, so your instructor can see activity.'}
      </p>

      {openApp && (
        <div className="dk-window">
          <div className="dk-window-bar">
            <span>{openApp}</span>
            <button
              type="button"
              className="dk-window-close"
              aria-label={`Close ${openApp}`}
              onClick={() => setOpenApp(null)}
            >
              <X size={14} />
            </button>
          </div>
          <div className="dk-window-body">
            <span className="dk-window-dot" />
          </div>
        </div>
      )}

      <div className="dk-demo">
        <strong>Prototype demo</strong>
        <button
          type="button"
          onClick={() => {
            setOpenApp('game.exe')
            setPopup('warning')
          }}
        >
          Instructor warning
        </button>
        <button
          type="button"
          onClick={() => {
            setBlockedApp('game.exe')
            setPopup('blocked')
          }}
        >
          Blocked application
        </button>
        <button type="button" onClick={() => navigate('/student/website-blocked')}>
          Blocked website
        </button>
        <button type="button" onClick={() => navigate('/student/freeze')}>
          Freeze mode
        </button>
        <button type="button" onClick={() => navigate('/student/server-unavailable')}>
          Server unavailable
        </button>
        <button type="button" onClick={() => navigate('/student/materials')}>
          Back to student client
        </button>
      </div>

      {shown && (
        <div className="dk-popup" role="alertdialog" aria-modal="true">
          <h2>
            <TriangleAlert size={18} />
            {shown === 'warning'
              ? 'Warning from your instructor'
              : 'Not allowed during this examination'}
          </h2>

          {shown === 'warning' ? (
            <>
              <p>
                Your instructor has issued a warning about an application
                running on this computer: {popupApp}.
              </p>
              <p>Please follow the rules for this session.</p>
            </>
          ) : (
            <>
              <p>{popupApp} cannot be opened during this examination.</p>
              <p>Use only the applications your instructor allowed.</p>
              <p className="dk-small">
                Your instructor can see this attempt. No computer is shut down.
              </p>
            </>
          )}

          <button type="button" className="dk-ok" onClick={handleOk}>
            {shown === 'warning' ? 'I understand' : 'OK'}
          </button>
        </div>
      )}

      <div className="dk-taskbar">
        <span className="dk-start" />
        <span className="dk-search" />
        <span className="dk-clock">{nowTime()}</span>
      </div>
    </div>
  )
}

export default StudentDesktop