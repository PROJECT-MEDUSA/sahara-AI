import React, { useState } from 'react'
import { HeartPulse, FileText } from 'lucide-react'
import HealthProblems from './HealthProblems'
import MedicalDocuments from './MedicalDocuments'

export default function MedicalManagement({ patientId }) {

  const [tab, setTab] = useState('health')

  if (!patientId) return null

  return (
    <section className="medical-management">

      <h2>Medical Records</h2>
      <p>स्वास्थ्य तथा मेडिकल विवरण</p>

      <div className="medical-management-tabs">

        <button
          type="button"
          aria-pressed={tab === 'health'}
          className={tab === 'health' ? 'selected' : ''}
          onClick={() => setTab('health')}
        >
          <HeartPulse size={22}/>
          Health Problems
        </button>

        <button
          type="button"
          aria-pressed={tab === 'reports'}
          className={tab === 'reports' ? 'selected' : ''}
          onClick={() => setTab('reports')}
        >
          <FileText size={22}/>
          Medical Reports
        </button>

      </div>

      {tab === 'health' && (
        <HealthProblems
          key={patientId}
          patientId={patientId}
        />
      )}

      {tab === 'reports' && (
        <MedicalDocuments
          key={patientId}
          patientId={patientId}
        />
      )}

    </section>
  )
}
