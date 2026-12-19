import React, { useState, useEffect } from 'react'
import { ShieldCheck } from 'lucide-react'
import { supabase } from '../services/supabase'
import {
  setFamilyMedicalPermission
} from '../services/healthProblemService'

export default function MedicalPermission({ patientId }) {

  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    let alive = true

    async function load() {

      try {

        const { data, error } = await supabase
          .from('consents')
          .select('granted')
          .eq('patient_id', patientId)
          .eq('consent_type', 'family_medical_edit')
          .maybeSingle()

        if (error) throw error

        if (alive) setEnabled(data?.granted === true)

      } catch (e) {

        if (alive) setError(e.message)

      } finally {

        if (alive) setBusy(false)

      }
    }

    load()

    return () => { alive = false }

  }, [patientId])

  async function change() {

    if (busy) return

    setBusy(true)
    setError('')

    try {

      const next = !enabled

      await setFamilyMedicalPermission(next)

      setEnabled(next)

    } catch (e) {

      setError(e.message)

    } finally {

      setBusy(false)

    }
  }

  return (
    <section className="health-manager">

      <div className="health-manager-heading">
        <ShieldCheck size={30}/>
        <h3>Family Medical Access</h3>
      </div>

      <p>
        Allow approved family members to view
        and add your health problems and medical reports.
      </p>

      <strong>
        {busy ? 'Please wait...' :
          enabled ? 'Access enabled' : 'Access disabled'}
      </strong>

      <button
        type="button"
        disabled={busy}
        onClick={change}
      >
        {enabled ? 'Revoke Access' : 'Allow Family Access'}
      </button>

      {error && <p role="alert">{error}</p>}

    </section>
  )
}
