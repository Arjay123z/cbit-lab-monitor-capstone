import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CircleX } from 'lucide-react'
import { addInstructor, instructors } from '../../data/instructor'
import './InstructorLogin.css'

type RegisterError = { title: string; message: string }

const USERNAME_PATTERN = /^[a-z0-9._]{4,20}$/i

function InstructorRegister() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<RegisterError | null>(null)
  const [usernameError, setUsernameError] = useState('')  

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    
    setUsernameError('')
    setError(null)
    
    const name = fullName.trim()
    const user = username.trim()

    if (!name || !user || !password) {
      setError({
        title: 'Missing information',
        message: 'Fill in every field.',
      })
      return
    }

    if (!USERNAME_PATTERN.test(user)) {
      setUsernameError('Use 4 to 20 letters, numbers, dots or underscores.')
      return
    }

    if (instructors.some((i) => i.username.toLowerCase() === user.toLowerCase())) {
      setUsernameError('That username is already in use. Choose another username.')
      return
    }

    if (password.length < 8) {
      setError({
        title: 'Password too short',
        message: 'Use at least 8 characters.',
      })
      return
    }


    addInstructor(name, user, password)
    setError(null)
    navigate('/instructor/login', { state: { registered: true } })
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
        <form className="login-card" onSubmit={handleSubmit} noValidate>
          <h2>Create an instructor account</h2>

          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            type="text"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <label htmlFor="regUsername">Username</label>
          <input
            id="regUsername"
            type="text"
            className={usernameError ? 'login-input-error' : undefined}
            placeholder="Choose a username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          {usernameError && (
            <p className="login-field-error" role="alert">
              <CircleX size={14} />
              <span>{usernameError}</span>
            </p>
          )}

          <label htmlFor="regPassword">Password</label>
          <input
            id="regPassword"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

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
            Create account
          </button>

          <p className="login-footer">
            Already registered? <Link to="/instructor/login">Back to sign in</Link>
          </p>
        </form>
      </main>
    </div>
  )
}

export default InstructorRegister