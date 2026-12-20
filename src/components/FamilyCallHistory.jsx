import React, { useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import {
  Phone,
  PhoneOff,
  PhoneMissed,
  PhoneIncoming,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'

const statuses = {
  completed: {
    label: 'Call completed',
    icon: CheckCircle,
    color: '#16805D'
  },
  answered: {
    label: 'Call answered',
    icon: PhoneIncoming,
    color: '#16805D'
  },
  declined: {
    label: 'Call declined',
    icon: PhoneOff,
    color: '#DC4545'
  },
  unanswered: {
    label: 'Call not answered',
    icon: PhoneMissed,
    color: '#D97706'
  },
  expired: {
    label: 'Call expired',
    icon: Clock,
    color: '#D97706'
  },
  scheduled: {
    label: 'Scheduled call',
    icon: Clock,
    color: '#2563EB'
  },
  ringing: {
    label: 'Incoming call',
    icon: Phone,
    color: '#2563EB'
  },
  failed: {
    label: 'Call failed',
    icon: AlertCircle,
    color: '#DC4545'
  }
}

export default function FamilyCallHistory() {
  const [calls, setCalls] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    let running = false

    async function refresh() {
      if (running) return
      running = true

      try {
        const { data, error } = await supabase.rpc(
          'get_family_call_history'
        )

        if (error) throw error

        if (mounted) {
          setCalls(data || [])
          setError('')
        }
      } catch (e) {
        if (mounted) {
          setCalls([])
          setError(e.message)
        }
      } finally {
        running = false
        if (mounted) setLoading(false)
      }
    }

    refresh()
    const timer = setInterval(refresh, 5000)

    return () => {
      mounted = false
      clearInterval(timer)
    }
  }, [])

  const answered = calls.filter(c =>
    ['answered', 'completed'].includes(c.status)
  ).length

  const declined = calls.filter(c =>
    c.status === 'declined'
  ).length

  const unanswered = calls.filter(c =>
    c.status === 'unanswered'
  ).length

  return (
    <section className="family-call-history">

      <header>
        <h2>Care Call Activity</h2>
        <p>Stay connected with your loved ones.</p>
        <small>Updates automatically every 5 seconds</small>
      </header>

      <div className="family-call-stats">
        <div>
          <strong style={{color:'#16805D'}}>{answered}</strong>
          <span>Answered</span>
        </div>
        <div>
          <strong style={{color:'#DC4545'}}>{declined}</strong>
          <span>Declined</span>
        </div>
        <div>
          <strong style={{color:'#D97706'}}>{unanswered}</strong>
          <span>Unanswered</span>
        </div>
      </div>

      {loading && <p>Loading call activity...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && calls.length === 0 && (
        <p>No shared call activity yet.</p>
      )}

      <div className="family-call-list">
        {calls.map(call => {
          const info = statuses[call.status] || {
            label: call.status,
            icon: Phone,
            color: '#64748B'
          }

          const Icon = info.icon

          return (
            <article
              key={call.call_id}
              className="family-call-item"
            >
              <div
                className="family-call-icon"
                style={{color: info.color}}
              >
                <Icon size={23}/>
              </div>

              <div className="family-call-details">
                <strong>{call.patient_name}</strong>

                <span style={{color:info.color}}>
                  {info.label}
                </span>

                <small>
                  {new Date(call.scheduled_at)
                    .toLocaleString('en-GB', {
                      timeZone: 'Asia/Kathmandu',
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    })}
                  {' Nepal time'}
                </small>
              </div>
            </article>
          )
        })}
      </div>

      <small>
        Call status does not confirm medication intake
        or the patient's medical condition.
      </small>

    </section>
  )
}
