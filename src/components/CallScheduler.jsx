import { createUUID } from '../services/uuid.js'
import React, { useState, useRef } from 'react'
import { supabase } from '../services/supabase'

export default function CallScheduler() {

  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [success, setSuccess] = useState(false)

  const lock = useRef(false)
  const request = useRef(null)

  async function scheduleCall(dueAt) {

    if (lock.current) return

    if (
      Number.isNaN(dueAt.getTime()) ||
      dueAt.getTime() <= Date.now()
    ) {
      setSuccess(false)
      setMessage('कृपया आउने समय छान्नुहोस्।')
      return
    }

    lock.current = true
    setBusy(true)
    setMessage('समय राख्दै छ...')
    setSuccess(false)

    const due = dueAt.toISOString()

    if (request.current?.due !== due) {
      request.current = {
        due,
        id: createUUID()
      }
    }

    try {

      const { data, error } = await supabase.rpc(
        'schedule_patient_call',
        {
          p_due_at: due,
          p_request_id: request.current.id
        }
      )

      if (error) throw error

      if (!data) {
        throw new Error('Call was not scheduled')
      }

      setScheduledTime(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kathmandu',
          dateStyle: 'medium',
          timeStyle: 'short'
        }).format(dueAt)
      )

      setSuccess(true)
      setMessage('फोन गर्ने समय राखियो।')
      request.current = null

    } catch (error) {

      setMessage('Failed: ' + error.message)

    } finally {

      lock.current = false
      setBusy(false)
    }
  }

  function scheduleAfter(minutes) {

    scheduleCall(
      new Date(Date.now() + minutes * 60000)
    )
  }

  function scheduleCustom(event) {

    event.preventDefault()

    if (!date || !time) {
      setSuccess(false)
      setMessage('मिति र समय छान्नुहोस्।')
      return
    }

    const dueAt = new Date(
      `${date}T${time}:00+05:45`
    )

    scheduleCall(dueAt)
  }

  return (

    <section className="call-scheduler">

      <h2>Schedule AI Call</h2>

      <p>सहाराले फोन गर्ने समय छान्नुहोस्।</p>

      <form onSubmit={scheduleCustom}>

        <label htmlFor="call-date">
          मिति / Date
        </label>

        <input
          id="call-date"
          type="date"
          value={date}
          disabled={busy}
          onChange={e => setDate(e.target.value)}
          required
        />

        <label htmlFor="call-time">
          समय / Time
        </label>

        <input
          id="call-time"
          type="time"
          value={time}
          disabled={busy}
          onChange={e => setTime(e.target.value)}
          required
        />

        <small>Nepal Time — Asia/Kathmandu</small>

        <button
          type="submit"
          disabled={busy}
        >
          {busy ? 'राख्दै छ...' : 'Schedule Call'}
        </button>

      </form>

      <div className="quick-call">

        <h3>Quick Call Test</h3>

        <div className="quick-call-buttons">

          {[1, 5, 10].map(minutes => (

            <button
              key={minutes}
              type="button"
              disabled={busy}
              onClick={() => scheduleAfter(minutes)}
            >
              {minutes} min
            </button>

          ))}

        </div>

      </div>

      <p role="status">
        {message}
      </p>

      {success && (

        <div className="scheduled-success">

          <strong>Call Scheduled</strong>

          <p>{scheduledTime} — Nepal Time</p>

          <small>
            सहाराले तोकिएको समयपछि फोन गर्नेछ।
          </small>

        </div>

      )}

    </section>
  )
}

