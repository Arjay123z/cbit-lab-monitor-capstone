import { Bell, CirclePlay, Clock, Monitor, MonitorOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSession } from "../context/sessionContext";
import { useConflicts } from "../context/conflictContext";
import { useLab } from "../context/labContext";
import { useSessionTimer } from "../hooks/useSessionTimer";
import { formatRemaining } from "../utils/time";

import './TopBar.css'

function TopBar() {
    const { session } = useSession()
    const navigate = useNavigate() 
    const { conflicts } = useConflicts()
    const pending =
        session?.type === 'Laboratory Examination'
            ? 0
            : conflicts.filter((c) => c.status === 'pending').length
    const { selectedClass } = useLab()
    const { remainingMs } = useSessionTimer(session)

    return (
        <div className="topbar">
            <div className="topbar-left">
                {session && remainingMs !== null && (
                    <span
                        className={
                            remainingMs <= 60000
                                ? 'topbar-chip topbar-chip-urgent'
                                : 'topbar-chip'
                        }
                    >
                        <Clock size={14} />
                        {remainingMs === 0
                            ? 'Time is up'
                            : `Time left ${formatRemaining(remainingMs)}`}
                    </span>
                )}
                {session ? (
                    <>
                        <strong>{session.name}</strong>
                        <span className="topbar-chip">
                            <CirclePlay size={14} />
                            {session.type}
                        </span>
                        <span className="topbar-text">
                            {session.className}. {session.status}. Started by{' '}
                            {session.startedBy}
                        </span>
                    </>
                ) : (
                    <>
                    <strong>No active session</strong>
                    <span className="topbar-text">{selectedClass?.name}</span>
                    </>
                )}
            </div>

            <div className="topbar-right">
                {session ? (
                    <span className="topbar-chip">
                        <Monitor size={14} />
                        Monitoring active
                    </span>
                ) : (
                    <span className="topbar-chip topbar-chip-off">
                        <MonitorOff size={14} />
                        Not monitoring
                    </span>
                )}

                <button
                    type="button"
                    className="topbar-bell"
                    aria-label="Notifications"
                    onClick={() => navigate('/instructor/notifications')}
                >
                    <Bell size={18} />
                    {session && pending > 0 && (
                        <span className="topbar-badge">{pending}</span>
                    )}
                </button>
            </div>
        </div>
    )
}

export default TopBar