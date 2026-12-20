import FamilyCallHistory from './FamilyCallHistory'
import React, { useEffect, useState } from 'react'
import {
  HeartPulse,
  Pill,
  Moon,
  Utensils,
  Smile,
  RefreshCw,
  AlertCircle,
  CalendarClock,
  ShieldCheck
} from 'lucide-react'

import { getFamilyReports } from '../services/familyReportService'

const labels = {
  good: 'Good',
  okay: 'Okay',
  low: 'Low mood',
  poor: 'Poor sleep',
  unknown: 'Not reported',
  reported_taken: 'Reported taken',
  reported_not_taken: 'Reported not taken',
  reported_eaten: 'Reported eaten',
  reported_not_eaten: 'Reported not eaten'
}

export default function FamilyHealthReports() {

  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    let mounted = true
    let running = false

    async function refresh() {
      if (running) return
      running = true

      try {
        const rows = await getFamilyReports()

        if (mounted) {
          setReports(rows)
          setError('')
        }

      } catch (e) {
        if (mounted) {
          setReports([])
          setError(e.message)
        }
      } finally {
        running = false
        if (mounted) setLoading(false)
      }
    }

    refresh()

    const timer = setInterval(refresh, 10000)

    return () => {
      mounted = false
      clearInterval(timer)
    }

  }, [])

  return (
    <section className="stack"><FamilyCallHistory />

      <div className="row">
        <HeartPulse size={30}/>
        <h2>AI Health Reports</h2>
      </div>

      <p>
        Health updates from Sahara AI calls, shared with patient permission.
      </p>

      <small>
        <RefreshCw size={14}/> Updates automatically every 10 seconds
      </small>

      {loading && <p>Loading reports...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && !reports.length && (
        <div className="card stack">
          <HeartPulse size={40}/>
          <h3>No shared health reports yet</h3>
          <p>
            Reports will appear after Sahara AI processes a call
            and automatic sharing is enabled.
          </p>
        </div>
      )}

      {reports.map(report => (

        <article
          className="card stack ai-health-report"
          key={report.report_id}
        >

          <div className="row">
            <ShieldCheck size={28}/>
            <div>
              <h2>{report.patient_name}</h2>
              <small>
                {new Date(report.created_at).toLocaleString(
                  'en-GB',
                  { timeZone: 'Asia/Kathmandu' }
                )} Nepal time
              </small>
            </div>
          </div>

          <div className="report-metrics">

            {[
              [Pill, 'Medicine', report.medicine],
              [Utensils, 'Food', report.food],
              [Moon, 'Sleep', report.sleep],
              [Smile, 'Mood', report.mood]
            ].map(([Icon, label, value]) => (

              <div className="report-metric" key={label}>
                <Icon size={25}/>
                <small>{label}</small>
                <strong>{labels[value] || 'Not reported'}</strong>
              </div>

            ))}

          </div>

          <div className="report-summary">
            <h3>AI Health Summary</h3>
            <p>{report.summary || 'No summary available.'}</p>
          </div>

          {report.important_update && (
            <div className="report-attention">
              <AlertCircle size={24}/>
              <div>
                <h3>Important Update</h3>
                <p>{report.important_update}</p>
              </div>
            </div>
          )}

          {report.attention === 'potentially_urgent' && (
            <p role="alert">
              A potentially urgent concern was reported.
              Contact your parent and seek appropriate medical help.
              Do not rely on this dashboard for emergency monitoring.
            </p>
          )}

          {report.follow_up && (
            <div className="report-followup">
              <CalendarClock size={24}/>
              <div>
                <h3>Suggested AI Follow-up</h3>
                <p>{report.follow_up}</p>
              </div>
            </div>
          )}

          <small>
            {report.confirmed ? 'Patient-confirmed information.' : 'Automatic AI summary. Not independently verified.'}
            Not a medical diagnosis.
          </small>

        </article>

      ))}

    </section>
  )
}


