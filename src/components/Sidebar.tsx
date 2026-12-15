import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
    LayoutDashboard, BookOpen, CirclePlay, Users, Send,
    ShieldCheck, Bell, Inbox, ClipboardList, LogOut, UserCheck, Cpu,
    CalendarDays, TriangleAlert, ChartColumn,
} from 'lucide-react'
import { clearSession, getSessionId } from '../services/sessions'
import { findInstructor } from '../data/instructor'
import ConfirmDialog from './ConfirmDialog'
import './Sidebar.css'

const links = [
    {to: '/instructor/dashboard', label: 'Dashboard', icon: LayoutDashboard},
    {to: '/instructor/classes', label: 'Classes', icon: BookOpen},
    {to: '/instructor/sessions', label: 'Sessions', icon: CirclePlay},
    {to: '/instructor/students', label: 'Student Accounts', icon: Users},
    {to: '/instructor/distribution', label: 'Activity Distribution', icon: Send},
    {to: '/instructor/rules', label: 'Application Rules', icon: ShieldCheck},
    {to: '/instructor/notifications', label: 'Notifications', icon: Bell},
    {to: '/instructor/submissions', label: 'Submissions', icon: Inbox},
    {to: '/instructor/events', label: 'Event Records', icon: ClipboardList},
    {to: '/instructor/attendance', label: 'Attendance', icon: UserCheck},
    {to: '/instructor/units', label: 'Computer Units', icon: Cpu},
    {to: '/instructor/schedule', label: 'Schedule', icon: CalendarDays},
    {to: '/instructor/incidents', label: 'Incidents', icon: TriangleAlert},
    {to: '/instructor/reports', label: 'Reports', icon: ChartColumn},
]

function Sidebar() {
    const instructor = findInstructor(getSessionId())
    const [confirming, setConfirming] = useState(false)
    const navigate = useNavigate()

    function signOut() {
        clearSession()
        navigate('/instructor/login')
}
    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <img className="sidebar-seal" src="/seal.png" alt="" />
                <span>CBIT Lab Monitor</span>
            </div>

            <nav className="sidebar-nav">
                {links.map((link) => {
                    const Icon = link.icon
                    return (
                        <NavLink key={link.to} to={link.to} className="sidebar-link">
                            <Icon size={18} />
                            <span>{link.label}</span>
                        </NavLink>
                    )
                })}
            </nav>

            <div className="sidebar-footer">
                <button type="button" className="sidebar-link" onClick={() => setConfirming(true)}>
                    <LogOut size={18} />
                    <span>Sign out</span>
                </button>
                <p>Signed in: {instructor?.fullName ?? 'Guest'}</p>
            </div>
            {confirming && (
                <ConfirmDialog
                    title="Sign out of CBIT Lab Monitor?"
                    message={`Signed in: ${instructor?.fullName ?? 'Guest'}. Your class and session settings are kept on the server.`}
                    confirmLabel="Sign out"
                    onConfirm={signOut}
                    onCancel={() => setConfirming(false)}
                />
            )}
        </aside>
    )
}

export default Sidebar
