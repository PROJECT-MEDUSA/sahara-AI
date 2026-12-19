import React, { useState, useEffect } from 'react'
import { HeartPulse, Plus, RefreshCw } from 'lucide-react'

import {
  getHealthProblems,
  addHealthProblem
} from '../services/healthProblemService'

export default function HealthProblems({ patientId }) {

  const [problems, setProblems] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState('unknown')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {

    if (!patientId) return

    setLoading(true)
    setError('')

    try {
      setProblems(await getHealthProblems(patientId))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setProblems([])
    load()
  }, [patientId])

  async function save(event) {

    event.preventDefault()

    if (busy || !patientId) return

    if (!title.trim() || !description.trim()) {
      setError('Please enter the health problem and details.')
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    try {

      await addHealthProblem(
        patientId,
        title.trim(),
        description.trim(),
        severity
      )

      setTitle('')
      setDescription('')
      setSeverity('unknown')
      setMessage('Health problem saved successfully.')
      await load()

    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  if (!patientId) return null

  return (

    <section className="health-manager">

      <div className="health-manager-heading">
        <HeartPulse size={30}/>
        <div>
          <h2>Health Problems</h2>
          <p>स्वास्थ्य समस्या तथा विवरण</p>
        </div>
      </div>

      <form onSubmit={save} className="health-manager-form">

        <label>Health problem / स्वास्थ्य समस्या</label>

        <input
          value={title}
          maxLength={150}
          onChange={e => setTitle(e.target.value)}
          placeholder="e.g. Knee pain"
          required
        />

        <label>Description / विवरण</label>

        <textarea
          value={description}
          maxLength={2000}
          onChange={e => setDescription(e.target.value)}
          placeholder="समस्याको बारेमा लेख्नुहोस्..."
          rows={4}
          required
        />

        <label>Reported severity / समस्याको अवस्था</label>

        <select
          value={severity}
          onChange={e => setSeverity(e.target.value)}
        >
          <option value="unknown">Unknown</option>
          <option value="mild">Mild</option>
          <option value="moderate">Moderate</option>
          <option value="severe">Severe</option>
        </select>

        <p className="health-manager-note">
          This records reported symptoms, not a diagnosis.
          For urgent or severe symptoms, seek medical care.
        </p>

        <button type="submit" disabled={busy}>
          <Plus size={20}/>
          {busy ? 'Saving...' : 'Add Health Problem'}
        </button>

      </form>

      {error && <p role="alert" style={{color:'#b42318'}}>{error}</p>}

      {message && <p role="status" style={{color:'#21865a'}}>{message}</p>}

      <div className="health-manager-heading">
        <h3>Recorded Health Problems</h3>
        <button
          type="button"
          onClick={load}
          disabled={loading || busy}
        >
          <RefreshCw size={18}/>
        </button>
      </div>

      {loading && <p>Loading...</p>}

      {!loading && problems.length === 0 && (
        <p>No health problems available.</p>
      )}

      {problems.map(problem => (

        <article className="health-problem-card" key={problem.id}>

          <h3>{problem.title}</h3>

          <p>{problem.description}</p>

          <div className="health-problem-meta">
            <span>Severity: {problem.severity}</span>
            <span>Status: {problem.status}</span>
          </div>

          <small>
            {new Date(problem.created_at).toLocaleString(
              'en-NP',
              { timeZone: 'Asia/Kathmandu' }
            )}
          </small>

        </article>

      ))}

    </section>

  )
}
