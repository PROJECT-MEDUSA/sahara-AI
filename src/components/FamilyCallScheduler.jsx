import { createUUID } from '../services/uuid.js'
import React, { useEffect, useState } from 'react'
import { PhoneCall, Clock3 } from 'lucide-react'
import { supabase } from '../services/supabase'
import { getFamilyConnections } from '../services/familyService'

export default function FamilyCallScheduler() {

  const [parents, setParents] = useState([])
  const [patientId, setPatientId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getFamilyConnections()
      .then(rows => {
        const approved = rows.filter(
          row => row.status === 'approved'
        )
        setParents(approved)
        setPatientId(approved[0]?.patient_id || '')
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  async function schedule(dueAt) {

    if (!patientId || busy) return

    setBusy(true)
    setMessage('')
    setError('')

    try {

      const { error } = await supabase.rpc(
        'schedule_family_call',
        {
          p_patient_id: patientId,
          p_due_at: dueAt.toISOString(),
          p_request_id: createUUID()
        }
      )

      if (error) throw error

      setMessage(
        'AI call scheduled for ' +
        dueAt.toLocaleString('en-GB', {
          timeZone: 'Asia/Kathmandu'
        }) + ' Nepal time'
      )

    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  function quickSchedule(minutes) {
    schedule(new Date(Date.now() + minutes * 60000))
  }

  return (
    <section className="card stack">

      <PhoneCall size={32}/>

      <h2>Schedule AI Call</h2>

      <p>Arrange a Nepali AI check-in for your parent.</p>

      {loading && <p>Loading connections...</p>}

      {!loading && parents.length === 0 && (
        <p>No approved family connection available.</p>
      )}

      {parents.length > 0 && (
        <>

          <label className="field">
            Select parent
            <select
              value={patientId}
              onChange={e => setPatientId(e.target.value)}
            >
              {parents.map(parent => (
                <option
                  key={parent.patient_id}
                  value={parent.patient_id}
                >
                  {parent.patient_name}
                </option>
              ))}
            </select>
          </label>

          <h3>Quick schedule</h3>

          <div className="row">
            {[1, 5, 10].map(minutes => (
              <button
                key={minutes}
                className="soft"
                disabled={busy}
                onClick={() => quickSchedule(minutes)}
              >
                <Clock3 size={18}/>
                {minutes} min
              </button>
            ))}
          </div>

          <h3>Custom schedule (Nepal time)</h3>

          <form
            className="stack"
            onSubmit={e => {
              e.preventDefault()
              schedule(
                new Date(`${date}T${time}:00+05:45`)
              )
            }}
          >

            <label className="field">
              Date
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </label>

            <label className="field">
              Time
              <input
                type="time"
                required
                value={time}
                onChange={e => setTime(e.target.value)}
              />
            </label>

            <button
              className="pill"
              disabled={busy}
              type="submit"
            >
              <PhoneCall size={20}/>
              {busy ? 'Scheduling...' : 'Schedule call'}
            </button>

          </form>

        </>
      )}

      {message && (
        <p role="status" style={{color:'#21865a'}}>
          {message}
        </p>
      )}

      {error && (
        <p role="alert" style={{color:'#b91c1c'}}>
          {error}
        </p>
      )}

    </section>
  )
}

