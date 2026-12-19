import React, { useState, useEffect } from 'react'
import { Flame, CalendarDays, RefreshCw } from 'lucide-react'
import { supabase } from '../services/supabase'

export default function WeeklyMedicationReport({ patientId }) {

  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {

    setError('')

    try {

      const { data, error } = await supabase.rpc(
        'get_weekly_medication_report',
        { p_patient_id: patientId }
      )

      if (error) throw error

      setRows(data || [])

    } catch (e) {
      setRows([])
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {

    setRows([])
    setLoading(true)
    load()

    const timer = setInterval(load, 15000)

    return () => clearInterval(timer)

  }, [patientId])

  const total = rows.reduce(
    (n,r) => n + Number(r.scheduled_count), 0
  )

  const taken = rows.reduce(
    (n,r) => n + Number(r.taken_count), 0
  )

  const missed = rows.reduce(
    (n,r) => n + Number(r.missed_count), 0
  )

  const unknown = rows.reduce(
    (n,r) => n + Number(r.unconfirmed_count), 0
  )

  let streak = 0

  // Count consecutive completed calendar days.
  // Exclude today because its schedule may be incomplete.

  for (const row of rows.slice(0,-1).reverse()) {

    if (
      Number(row.scheduled_count) > 0 &&
      Number(row.taken_count) ===
      Number(row.scheduled_count)
    ) {
      streak++
    } else {
      break
    }
  }

  const rate = total
    ? Math.round(taken / total * 100)
    : null

  return (

    <section className="card stack weekly-care">

      <div className="split">
        <h3><CalendarDays size={22}/> Weekly Care</h3>
        <button className="soft" onClick={load}>
          <RefreshCw size={18}/>
        </button>
      </div>

      {loading ? <p>Loading...</p> : error ? (
        <p role="alert">{error}</p>
      ) : <>

        <div className="care-streak">

          <Flame size={38} color="#ed982c"/>

          <div>
            <h2>{streak} day streak</h2>
            <small>Completed days within this report</small>
          </div>

        </div>

        <div className="care-week">

          {rows.map(row => {

            const count = Number(row.scheduled_count)
            const done = Number(row.taken_count)

            const complete = count > 0 && done === count

            return (

              <div key={row.report_date}>

                <small>
                  {new Date(
                    row.report_date + 'T12:00:00'
                  ).toLocaleDateString(
                    'en-US',{weekday:'short'}
                  )}
                </small>

                <span className={
                  complete ? 'care-day complete' : 'care-day'
                }>
                  {complete ? '✓' : count ? `${done}/${count}` : '—'}
                </span>

              </div>

            )
          })}

        </div>

        <div className="care-metrics">

          <div>
            <small>Reported adherence</small>
            <h2>{rate === null ? '—' : rate + '%'}</h2>
          </div>

          <div>
            <small>Reported taken</small>
            <h2>{taken}/{total}</h2>
          </div>

          <div>
            <small>Reported missed</small>
            <h2>{missed}</h2>
          </div>

          <div>
            <small>Unconfirmed</small>
            <h2>{unknown}</h2>
          </div>

        </div>

        {!total && (
          <p>No medication intake records yet.</p>
        )}

        <small>
          Based on recorded patient responses.
          Unanswered calls do not prove missed medication.
        </small>

      </>}

    </section>

  )
}
