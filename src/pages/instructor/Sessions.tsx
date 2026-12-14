import { useState } from "react";
import type { FormEvent } from "react";
import { CircleCheck, CirclePlay, Info, Lock } from "lucide-react";
import { useSession } from "../../context/sessionContext";
import type { Session } from "../../data/sessions";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useLab } from "../../context/labContext";
import { useRules } from "../../context/rulesContext";
import { describeRuleSet, ruleKeyFor } from "../../data/rules";
import './Sessions.css'

type SessionType = Session['type']

const typeOptions: { value: SessionType; points: string[] }[] = [
    {
        value: 'Laboratory Activity',
        points: [
        'One application allowlist or blocklist, plus website rules.',
        'You are notified of violations and choose: dismiss, warn, or request closure.',
        'Nothing is closed automatically.',
        'Rules can be changed during the session.',
        ],
    },
    {
        value: 'Laboratory Examination',
        points: [
        'Freeze mode starts automatically, also for students who sign in later.',
        'One application allowlist and website rules. Locked after the session starts.',
        'Unauthorized applications and Alt+Tab or Win+Tab are restricted.',
        'The student gets a warning. No computer is shut down.',
        ],
    },
]

const ruleInfo: Record<
    SessionType,
    {rules: string; freeze: string; summary: string}
> = {
    'Laboratory Activity': {
        rules: 'Blocklist and website rules, can be edited during the session',
        freeze: 'Not used in a Laboratory Activity',
        summary:'Blocklist: 2 applications, 1 website. Edit these in Application Rules.',
    },
    'Laboratory Examination': {
        rules: 'Allowlist and website rules, locked after the session starts',
        freeze: 'Starts automatically on all participating workstations',
         summary: 'Allowlist: 3 applications, 1 website. Locked after the session starts.',
  },
}

function Sessions() {
    const { session, startSession, endSession } = useSession()
    const {selectedClass} = useLab()
    const { rules } = useRules()
    const [name, setName] = useState('')
    const [type, setType] = useState<SessionType | null>(null)
    const [nameError, setNameError] = useState('')
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [limit, setLimit] = useState('0')

    function begin(chosen: SessionType) {
        startSession(name.trim(), chosen, limit === '0' ? undefined : Number(limit))
        setConfirmOpen(false)
        setName('')
        setType(null)
        setLimit('0')
    }

    function handleSubmit(event: FormEvent) {
        event.preventDefault()
        if (!type) return

        if (!name.trim()) {
            setNameError('Enter a session name.')
            return
        }
        setNameError('')

        if (type === 'Laboratory Examination') {
            setConfirmOpen(true)
            return
        }
        begin(type)
    }

    if (session) {
        const info = ruleInfo[session.type]
        
        return (
            <div className="sessions">
                <h1>Sessions</h1>
                <p className="ses-subtitle">
                    The active session. Only one session can run at a time.
                </p>

                <section className="ses-card">
                    <div className="ses-card-head">
                        <h2>{session.name}</h2>
                        <span className="ses-chip ses-chip-blue">
                            <CirclePlay size={13} /> {session.type}
                        </span>
                        <span className="ses-chip ses-chip-green">
                            <CircleCheck size={13} /> {session.status}
                        </span>
                    </div>

                    <dl className="ses-rows">
                        <div className="ses-row">
                            <dt>Class</dt>
                            <dd>{session.className}</dd>
                        </div>
                        <div className="ses-row">
                            <dt>Started by</dt>
                            <dd>{session.startedBy}</dd>
                        </div>
                        <div className="ses-row">
                            <dt>Type</dt>
                            <dd>{session.type}</dd>
                        </div>
                        <div className="ses-row">
                            <dt>Time limit</dt>
                            <dd>
                                {session.durationMin
                                    ? `${session.durationMin} minute${session.durationMin === 1 ? '' : 's'}. Student work is submitted automatically when time runs out.`
                                    : 'No time limit'}
                            </dd>
                        </div>
                        <div className="ses-row">
                            <dt>Rules</dt>
                            <dd>{info.rules}</dd>
                        </div>
                        <div className="ses-row">
                            <dt>Freeze mode</dt>
                            <dd>{info.freeze}</dd>
                        </div>
                    </dl>

                    <div className="ses-info">
                        <Info size={16} />
                        <p>
                            Only the instructor who started a session can end it. If another
                            session is already running, a new one cannot start and the
                            instructor is told which session is running. 
                        </p>
                    </div>

                    <button type="button" className="ses-outline" onClick={endSession}>
                        End session
                    </button>
                </section>
            </div>
        )
    }

    return (
        <div className="sessions">
            <h1>Start Session</h1>
            <p className="ses-subtitle">
                Name the session, choose its type, and start it.
            </p>

            <form onSubmit={handleSubmit} noValidate>
                <p className="ses-class">Class: {selectedClass?.name ?? 'No class selected'}</p>

                <label htmlFor="sessionName" className="ses-label">
                    Session name
                </label>
                <input 
                    id="sessionName"
                    type="text"
                    placeholder="Activity 1"
                    className={nameError ? 'ses-input ses-input-error' : 'ses-input'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                {nameError ? (
                    <p className="ses-error">{nameError}</p>
                ) : (
                    <p className="ses-hint">
                        Files and submissions are grouped under this name.
                    </p>
                )}

                <div className="ses-types">
                    {typeOptions.map((option) => (
                        <label
                            key={option.value}
                            className={
                                type === option.value
                                ? 'ses-type ses-type-selected'
                                : 'ses-type'
                            }
                        >
                            <div className="ses-type-head">
                                <input
                                    type="radio"
                                    name="sessionType"
                                    value={option.value}
                                    checked={type === option.value}
                                    onChange={() => setType(option.value)}
                                />
                                <strong>{option.value}</strong>
                                {type === option.value && (
                                    <span className="ses-chip ses-chip-blue">
                                        <CircleCheck size={13} /> Selected
                                    </span>
                                )}
                            </div>
                            <ul>
                                {option.points.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </label>
                    ))}
                </div>
                
                <label htmlFor="sessionLimit" className="ses-label ses-label-gap">
                    Time limit
                </label>
                <select
                    id="sessionLimit"
                    className="ses-input"
                    value={limit}
                    onChange={(e) => setLimit(e.target.value)}
                >
                    <option value="0">No time limit</option>
                    <option value="1">1 minute (for demo)</option>
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="90">1 hour 30 minutes</option>
                    <option value="120">2 hours</option>
                </select>
                <p className="ses-hint">
                    When time runs out, students' work is submitted automatically and their
                    workspace closes.
                </p>

                <div className="ses-info">
                    <Info size={16} />
                    <p>
                        {type
                        ? describeRuleSet(ruleKeyFor(type), rules[ruleKeyFor(type)])
                        : 'Choose a session type to see which rules apply.'}
                    </p>
                </div>

                {!type && (
                    <p className="ses-hint ses-hint-block">
                        Select a session type to enable Start Session.
                    </p>
                )}

                <button type="submit" className="ses-primary" disabled={!type}>
                    Start Session
                </button>
            </form>

            {confirmOpen && (
                <ConfirmDialog 
                    icon={<Lock size={20} />}
                    title="Start Laboratory Examination?"
                    message="Freeze mode and the examination restrictions start on all participating workstations, and students who sign in later get them too. Unauthorized applications are blocked and the student is warned.  No computer is shut down. Rules cannot be changed after the start."
                    confirmLabel="Start examination"
                    onConfirm={() => type && begin(type)}
                    onCancel= {() => setConfirmOpen(false)}
                />
            )}
        </div>
    )
}

export default Sessions