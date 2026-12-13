import { saveSessions } from '../../services/sessions'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CircleX, CircleCheck } from 'lucide-react'
import { instructors } from '../../data/instructor'
import { useLocation } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import './InstructorLogin.css'


type LoginError = { title: string; message: string}

function InstructorLogin() {
    const navigate = useNavigate()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState<LoginError | null>(null)
    const location = useLocation();
    const state = location.state as {
      expired?: boolean
      registered?: boolean
    } | null
    const expired = state?.expired === true
    const registered = state?.registered === true

    function handleSubmit(event: FormEvent) {
        event.preventDefault()

        if(!username.trim() || !password) {
            setError({
                title: 'Missing Information',
                message: 'Enter your username and password.',
            })
            return
        }

        const match = instructors.find(
            (i) => i.username === username.trim() && i.password === password,
        )

        if(!match) {
            setError({
                title: 'Sign in failed',
                message: 'Invalid username or password',
            })
            return
        }

        saveSessions(match.id)
        setError(null)
        navigate('/instructor/select-class')
    }
    function fillDemo() {
        if (!username) setUsername('instructor.a')
        if (!password) setPassword('password123')
    }

    function fillWrong() {
        setUsername('instructor.a')
        setPassword('wrong-password')
    }
    return (
        <div className="login-page">
            <aside className="login-brand">
                <img className="login-seal" src="/seal.png" alt="MSU-Naawan seal" />
                <h1>CBIT Lab Monitor</h1>
                <p className="login-system">
                    Class Monitoring and Management System for the Computer Laboratory
                </p>
                <p className="login-college">
                    College of Business and Information Technology
                </p>

                 <div className="login-grid">
                    <div className="login-grid-bar" />
                    <div className="login-grid-cells">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div key={i} className="login-grid-cell" />
                        ))}
                    </div>
                </div>
                   <p className="login-note">
          Works on the laboratory network. No internet needed.
        </p>
      </aside>

      <main className="login-main">
        <form className="login-card" onSubmit={handleSubmit}>
          <h2>Instructor sign in</h2>

          {expired && (
            <div className="login-expired">
              <TriangleAlert size={16} />
              <div>
                <strong>Signed out</strong>
                <p>
                  You were signed out because you were inactive. Your running
                  session continues. Sign in again to return.
                </p>
              </div>
            </div>
          )}

          {registered && (
            <div className="login-success">
              <CircleCheck size={16} />
              <div>
                <strong>Account created</strong>
                <p>Sign in with your new username and password.</p>
              </div>
            </div>
          )}

          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            placeholder="Enter your username"
            value={username}
            onFocus={fillDemo}
            onChange={(e) => setUsername(e.target.value)}
          />
          <label htmlFor="password">Password</label>
          <div className="login-password">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onFocus={fillDemo}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="login-show"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <CircleX size={18} />
              <div>
                <strong>{error.title}</strong>
                <p>{error.message}</p>
              </div>
            </div>
          )}

          <button type="submit" className="login-button">
            Sign in
          </button>

          <p className="login-footer">
            New instructor?{' '}
            <Link to="/instructor/register">Create an instructor account</Link>
          </p>
          
          <p className="login-footer">
            Demo: click a field to fill in values.{' '}
            <button type="button" className="login-link" onClick={fillWrong}>
              Try a wrong password
            </button>
          </p>
        </form>
      </main>
    </div>
  )
}

export default InstructorLogin