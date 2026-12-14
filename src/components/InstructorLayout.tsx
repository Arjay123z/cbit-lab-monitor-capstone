import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Menu } from 'lucide-react'
import TopBar from './TopBar'
import Sidebar from './Sidebar'
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { INACTIVITY_MS, useInactivity } from "../hooks/useInactivity";
import LockBanner from './LockBanner'
import './InstructorLayout.css'


function InstructorLayout() {
    const[menuOpen, setMenuOpen] = useState(false)
    const navigate = useNavigate();
    const handleIdle = useCallback(
        () => navigate("/instructor/signed-out"),
        [navigate],
  );
  useInactivity(INACTIVITY_MS, handleIdle);
    return (
        <div className='layout'>
            <header className='mobile-bar'>
                <button 
                    type="button"
                    className='mobile-menu-button'
                    aria-label='Open menu'
                    onClick={() => setMenuOpen(true)}
                >
                    <Menu size={22} />
                </button>
                <strong>CBIT Lab Monitor</strong>
            </header>

            <div 
                className={menuOpen ? 'layout-sidebar open' : 'layout-sidebar'}
                onClick={() => setMenuOpen(false)}
            >
            <Sidebar />
            </div>

            {menuOpen && (
                <div className='layout-overlay' onClick={() => setMenuOpen(false)} />
            )}

            <main className='layout-main'>
                <TopBar />
                <LockBanner />
                <Outlet />
            </main>
        </div>
    )
}

export default InstructorLayout