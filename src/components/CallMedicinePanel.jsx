import React, { useEffect, useState } from 'react'
import { Pill, Clock3 } from 'lucide-react'
import {
  getMedicines,
  getMedicinePhoto
} from '../services/medicineService'

function MedicinePhoto({ path }) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    let alive = true
    setUrl(null)

    async function load() {
      try {
        const result = await getMedicinePhoto(path)
        if (alive) setUrl(result)
      } catch {
        if (alive) setUrl(null)
      }
    }

    load()
    const timer = setInterval(load, 240000)

    return () => {
      alive = false
      clearInterval(timer)
    }
  }, [path])

  return (
    <div className="call-med-photo">
      {url ? (
        <img
          src={url}
          alt="Recorded medicine packaging"
          onError={() => setUrl(null)}
        />
      ) : <Pill size={32}/>}
    </div>
  )
}

export default function CallMedicinePanel({ patientId, medicineId, due }) {
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true

    async function load() {
      try {
        const rows = await getMedicines(patientId)
        if (alive) {
          setMedicines(rows)
          setError('')
        }
      } catch (e) {
        if (alive) setError(e.message)
      } finally {
        if (alive) setLoading(false)
      }
    }

    if (patientId) load()
    return () => { alive = false }
  }, [patientId])

  const rows = medicines.filter(m => !medicineId || m.id === medicineId).flatMap(medicine => {
    const schedules = medicine.medicine_schedules || []

    const active = schedules.filter(s => s.active)

    const latest = [...schedules].sort(
      (a,b) => new Date(b.created_at) - new Date(a.created_at)
    )[0]

    const selected = due ? [null] : active.length
      ? active
      : latest ? [latest] : [null]

    return selected.map(schedule => ({
      ...medicine,
      schedule
    }))
  }).sort((a,b) =>
    (a.schedule?.scheduled_time || '99:99')
      .localeCompare(b.schedule?.scheduled_time || '99:99')
  )

  return (
    <section className="call-medicine-panel">

      <h3><Pill size={21}/> तपाईंको औषधि</h3>
      <p>Recorded medicine information</p>

      {loading && <p>औषधि हेर्दै छ...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && rows.length === 0 && (
        <p>औषधिको विवरण छैन।</p>
      )}

      {rows.map(medicine => (
        <article
          className="call-med-card"
          key={medicine.id + (medicine.schedule?.id || '')}
        >
          <MedicinePhoto path={medicine.image_path}/>

          <div className="call-med-info">

            <strong>
              {medicine.medicine_name} {medicine.strength}
            </strong>

            <span>
              मात्रा: {medicine.prescribed_dose || 'Not recorded'}
            </span>

            <span className="call-med-time">
              <Clock3 size={16}/>
              {due ? new Date(due).toLocaleTimeString('en-GB',{timeZone:'Asia/Kathmandu',hour:'2-digit',minute:'2-digit'}) : medicine.schedule?.scheduled_time?.slice(0,5) || 'Not recorded'}
              {' · नेपाल समय'}
            </span>

            <small>
              {due ? 'Demo reminder' : medicine.verified && medicine.schedule?.active
                ? 'Verified record'
                : 'Unverified / inactive record'}
            </small>

          </div>
        </article>
      ))}

      <small>
        काल्पनिक परीक्षण विवरण। औषधि खाने निर्देशन होइन।
      </small>

    </section>
  )
}
