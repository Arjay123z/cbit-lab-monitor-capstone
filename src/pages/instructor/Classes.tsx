import { useState } from 'react'
import type { FormEvent } from 'react'
import { CircleCheck, MonitorOff } from 'lucide-react'
import { useLab } from '../../context/labContext'
import { useSession } from '../../context/sessionContext'
import { getSessionId } from '../../services/sessions'
import type { Student } from '../../data/students'
import './Classes.css'

function Classes() {
  const {
    classes,
    students,
    enrollments,
    selectedClass,
    selectClass,
    createClass,
    renameClass,
    enrollStudent,
    removeEnrollment,
  } = useLab()
  const { session } = useSession()

  const instructorId = getSessionId()
  const myClasses = classes.filter((c) => c.instructorId === instructorId)
  const current =
    selectedClass && selectedClass.instructorId === instructorId
      ? selectedClass
      : null

  const [newName, setNewName] = useState('')
  const [createError, setCreateError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [renameError, setRenameError] = useState('')
  const [enrollId, setEnrollId] = useState('')

  function countFor(classId: string) {
    return enrollments.filter((e) => e.classId === classId).length
  }

  function nameTaken(name: string, exceptId?: string) {
    return myClasses.some(
      (c) =>
        c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase(),
    )
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault()
    const name = newName.trim()
    if (!name) {
      setCreateError('Enter a class name.')
      return
    }
    if (nameTaken(name)) {
      setCreateError('You already have a class with this name.')
      return
    }
    const created = createClass(name)
    if (!current) selectClass(created.id)
    setNewName('')
    setCreateError('')
  }

  function startRename(id: string, currentName: string) {
    setEditingId(id)
    setEditName(currentName)
    setRenameError('')
  }

  function saveRename(id: string) {
    const name = editName.trim()
    if (!name) {
      setRenameError('Enter a class name.')
      return
    }
    if (nameTaken(name, id)) {
      setRenameError('You already have a class with this name.')
      return
    }
    renameClass(id, name)
    setEditingId(null)
  }

  const enrolledStudents = current
    ? enrollments
        .filter((e) => e.classId === current.id)
        .map((e) => students.find((s) => s.id === e.studentId))
        .filter((s): s is Student => s !== undefined)
    : []

  const available = current
    ? students.filter(
        (s) =>
          s.active &&
          !enrollments.some(
            (e) => e.classId === current.id && e.studentId === s.id,
          ),
      )
    : []

  const enrollValue = available.some((s) => s.id === enrollId)
    ? enrollId
    : (available[0]?.id ?? '')

  function handleEnroll() {
    if (!current || !enrollValue) return
    enrollStudent(current.id, enrollValue)
    setEnrollId('')
  }

  return (
    <div className="classes">
      <h1>Classes</h1>
      <p className="cls-subtitle">
        Classes you own, and the students enrolled in each.
      </p>

      <div className="cls-layout">
        <div className="cls-main">
          <div className="cls-table-wrap">
            <table className="cls-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Enrolled</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myClasses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="cls-empty">
                      You have no classes yet. Create one on the right.
                    </td>
                  </tr>
                ) : (
                  myClasses.map((c) => (
                    <tr key={c.id}>
                      <td>
                        {editingId === c.id ? (
                          <div>
                            <input
                              aria-label="New class name"
                              className="cls-input cls-input-small"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />
                            {renameError && (
                              <p className="cls-error">{renameError}</p>
                            )}
                          </div>
                        ) : (
                          c.name
                        )}
                      </td>
                      <td>{countFor(c.id)}</td>
                      <td>
                        {current?.id === c.id && (
                          <span className="cls-chip cls-chip-blue">
                            <CircleCheck size={13} /> Selected
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="cls-actions">
                          {editingId === c.id ? (
                            <>
                              <button
                                type="button"
                                className="cls-btn"
                                onClick={() => saveRename(c.id)}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                className="cls-btn"
                                onClick={() => setEditingId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="cls-btn"
                                disabled={current?.id === c.id || !!session}
                                onClick={() => selectClass(c.id)}
                              >
                                Select
                              </button>
                              <button
                                type="button"
                                className="cls-btn"
                                onClick={() => startRename(c.id, c.name)}
                              >
                                Rename
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="cls-hint">
            You can switch the selected class only when no session is running.
            You see and manage only your own classes.
          </p>

          {current ? (
            <>
              <h2>Students enrolled in {current.name}</h2>
              <div className="cls-table-wrap">
                <table className="cls-table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Account</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrolledStudents.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="cls-empty">
                          No students are enrolled in this class yet.
                        </td>
                      </tr>
                    ) : (
                      enrolledStudents.map((s) => (
                        <tr key={s.id}>
                          <td>{s.id}</td>
                          <td>{s.name}</td>
                          <td>
                            {s.active ? (
                              <span className="cls-chip cls-chip-green">
                                <CircleCheck size={13} /> Active
                              </span>
                            ) : (
                              <span className="cls-chip cls-chip-off">
                                <MonitorOff size={13} /> Deactivated
                              </span>
                            )}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="cls-btn"
                              onClick={() => removeEnrollment(current.id, s.id)}
                            >
                              Remove enrollment
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <p className="cls-hint">
                Removing an enrollment does not delete the student account or
                any earlier records.
              </p>
            </>
          ) : (
            myClasses.length > 0 && (
              <p className="cls-hint">
                No class is selected. Choose Select on one of your classes.
              </p>
            )
          )}
        </div>

        <aside className="cls-side">
          <form className="cls-card" onSubmit={handleCreate} noValidate>
            <h3>Create class</h3>
            <label htmlFor="newClassName" className="cls-label">
              Class name
            </label>
            <input
              id="newClassName"
              className={createError ? 'cls-input cls-input-error' : 'cls-input'}
              placeholder="e.g. Class C"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            {createError && <p className="cls-error">{createError}</p>}
            <button type="submit" className="cls-primary">
              Create class
            </button>
          </form>

          <section className="cls-card">
            <h3>Enroll a student</h3>
            {current ? (
              <>
                <label htmlFor="enrollStudent" className="cls-label">
                  Existing student account
                </label>
                <select
                  id="enrollStudent"
                  className="cls-input"
                  value={enrollValue}
                  disabled={available.length === 0}
                  onChange={(e) => setEnrollId(e.target.value)}
                >
                  {available.length === 0 ? (
                    <option value="">No accounts available</option>
                  ) : (
                    available.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id} {s.name}
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  className="cls-primary"
                  disabled={!enrollValue}
                  onClick={handleEnroll}
                >
                  Enroll
                </button>
              </>
            ) : (
              <p className="cls-hint">Select a class first.</p>
            )}
            <p className="cls-hint">
              Accounts are created in Student Accounts. A student can be
              enrolled in more than one class.
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}

export default Classes