import { supabase } from '../services/supabase'
import React, { useState, useEffect } from 'react'
import { Camera, Pencil, Pill, Plus } from 'lucide-react'
import MedicineScanner from './MedicineScanner'

import {
  getMedicines,
  saveMedicine,
  getMedicinePhoto
} from '../services/medicineService'

const emptyForm = {
  name: '',
  strength: '',
  dose: '',
  instructions: '',
  time: '',
  photo: null
}

function MedicinePhoto({ path }) {

  const [url, setUrl] = useState(null)

  useEffect(() => {

    let alive = true
    setUrl(null)

    async function load() {
      try {
        const photo = await getMedicinePhoto(path)
        if (alive) setUrl(photo)
      } catch {}
    }

    load()

    const timer = setInterval(load, 240000)

    return () => {
      alive = false
      clearInterval(timer)
    }

  }, [path])

  return url
    ? <img className="medicine-photo" src={url}
        alt="Recorded medicine packaging"/>
    : <Pill size={40}/>
}

export default function MedicineList({
  patientId,
  familyMode = false
}) {

  const [medicines, setMedicines] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [preview, setPreview] = useState(null)

  async function load() {

    setLoading(true)

    try {
      setMedicines(await getMedicines(patientId))
    } catch (e) {
      setMedicines([])
      setMessage(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setMedicines([])
    setShowForm(false)
    setForm(emptyForm)
    setEditing(null)
    load()
  }, [patientId])

  useEffect(() => {

    if (!form.photo) {
      setPreview(null)
      return
    }

    const url = URL.createObjectURL(form.photo)

    setPreview(url)

    return () => URL.revokeObjectURL(url)

  }, [form.photo])

  function update(field, value) {
    setForm(old => ({ ...old, [field]: value }))
  }

  function add() {
    setEditing(null)
    setForm(emptyForm)
    setMessage('')
    setShowForm(true)
  }

  function edit(medicine) {

    const schedules = medicine.medicine_schedules || []

    const latest = [...schedules].sort(
      (a,b) => String(b.created_at)
        .localeCompare(String(a.created_at))
    )[0]

    setEditing(medicine.id)

    setForm({
      name: medicine.medicine_name || '',
      strength: medicine.strength || '',
      dose: medicine.prescribed_dose || '',
      instructions: medicine.instructions || '',
      time: String(
        latest?.scheduled_time || ''
      ).slice(0,5),
      photo: null
    })

    setMessage('')
    setShowForm(true)
  }

  async function save(event) {

    event.preventDefault()

    if (busy || !patientId) return

    setBusy(true)
    setMessage('Saving medicine...')

    try {

      await saveMedicine(patientId, form, editing)

      setForm(emptyForm)
      setEditing(null)
      setShowForm(false)

      await load()

      setMessage(
        'Medicine saved. Prescription verification required.'
      )

    } catch (e) {
      setMessage(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="medicine-list">

      {!familyMode && <MedicineScanner/>}

      <h2>औषधि / Medicines</h2>

      <button
        type="button"
        disabled={busy}
        onClick={add}
      >
        <Plus size={20}/> Add Medicine
      </button>

      {showForm && (

        <form
          className="shared-medicine-form"
          onSubmit={save}
        >

          <h3>
            {editing ? 'Edit Medicine' : 'Add Medicine'}
          </h3>

          <div className="medicine-photo-upload">

            {preview
              ? <img src={preview} alt="Medicine preview"/>
              : <Camera size={40}/>
            }

            <strong>Add Medicine Photo</strong>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy}
              onChange={e =>
                update('photo', e.target.files?.[0] || null)
              }
            />

          </div>

          <label>Medicine name</label>

          <input
            value={form.name}
            maxLength={200}
            disabled={busy}
            onChange={e => update('name',e.target.value)}
            required
          />

          <label>Strength</label>

          <input
            value={form.strength}
            maxLength={100}
            disabled={busy}
            onChange={e => update('strength',e.target.value)}
            required
          />

          <label>Prescribed dose</label>

          <input
            value={form.dose}
            maxLength={200}
            disabled={busy}
            onChange={e => update('dose',e.target.value)}
            required
          />

          <label>Prescribed time - Nepal time</label>

          <input
            type="time"
            value={form.time}
            disabled={busy}
            onChange={e => update('time',e.target.value)}
            required
          />

          <label>Doctor instructions</label>

          <textarea
            value={form.instructions}
            maxLength={2000}
            disabled={busy}
            onChange={e =>
              update('instructions',e.target.value)
            }
          />

          <small>
            Enter only information from the prescription.
            Saving does not activate reminders.
          </small>

          <button type="submit" disabled={busy}>
            {busy ? 'Saving...' : 'Save Medicine'}
          </button>

          <button
            type="button"
            className="secondary"
            disabled={busy}
            onClick={() => {
              setShowForm(false)
              setForm(emptyForm)
            }}
          >
            Cancel
          </button>

        </form>
      )}

      {loading && <p>Loading medicines...</p>}

      {!loading && medicines.length === 0 && (
        <p>No medicines recorded.</p>
      )}

      {medicines.map(medicine => {

        const schedules = [
          ...(medicine.medicine_schedules || [])
        ].sort((a,b) => String(b.created_at)
          .localeCompare(String(a.created_at)))

        const latest = schedules[0]

        return (

          <article
            className="medicine-item"
            key={medicine.id}
          >

            <MedicinePhoto path={medicine.image_path}/>

            <h3>
              {medicine.medicine_name} {medicine.strength}
            </h3>

            <p>Dose: {medicine.prescribed_dose}</p>

            <p>
              Recorded time: {
                latest?.scheduled_time?.slice(0,5) ||
                'Not recorded'
              }
            </p>

            <p>{medicine.instructions}</p>

            <button type="button" disabled={busy} onClick={async()=>{
              setBusy(true)
              try {
                const {error}=await supabase.rpc('queue_demo_medicine_call',{p_patient_id:patientId,p_medicine_id:medicine.id})
                if(error) throw error
                setMessage('Demo call scheduled in one minute. Keep patient dashboard open.')
              }catch(e){setMessage(e.message)}finally{setBusy(false)}
            }}>Test medicine call in 1 minute</button>
            <small>
              {medicine.verified
                ? 'Verified'
                : 'Requires verification'}
            </small>

            <small>
              {latest?.active
                ? 'Schedule active'
                : 'Reminder not active'}
            </small>

            <button
              type="button"
              disabled={busy}
              onClick={() => edit(medicine)}
            >
              <Pencil size={18}/> Edit Medicine
            </button>

          </article>

        )
      })}

      <p role="status">{message}</p>

    </section>
  )
}
