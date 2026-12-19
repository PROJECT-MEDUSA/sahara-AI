import React, { useState, useEffect } from 'react'
import {
  FileText, Upload, Eye, RefreshCw
} from 'lucide-react'

import {
  uploadMedicalDocument,
  getMedicalDocuments,
  openMedicalDocument,
  analyzeMedicalDocument
} from '../services/medicalDocumentService'

export default function MedicalDocuments({ patientId }) {

  const [documents, setDocuments] = useState([])
  const [title, setTitle] = useState('')
  const [type, setType] = useState('prescription')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [fileKey, setFileKey] = useState(0)

  async function load() {

    if (!patientId) return

    setLoading(true)

    try {
      setDocuments(await getMedicalDocuments(patientId))
    } catch (e) {
      setDocuments([])
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setDocuments([])
    load()
  }, [patientId])

  async function upload(event) {

    event.preventDefault()

    if (busy || !patientId) return

    setBusy(true)
    setError('')
    setMessage('')

    try {

      const documentId = await uploadMedicalDocument(
        patientId, title, type, file
      )

      setTitle('')
      setFile(null)
      setFileKey(k => k + 1)
      setMessage('Report uploaded. AI is analyzing...')

      try {
        await analyzeMedicalDocument(documentId)
        setMessage('Medical summary is ready.')
      } catch (analysisError) {
        setError('Report saved, but AI analysis failed.')
      }

      await load()

    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function view(path) {

    const tab = window.open('about:blank', '_blank')

    if (!tab) {
      setError('Please allow popups to view the document.')
      return
    }

    tab.opener = null

    try {
      const url = await openMedicalDocument(path)
      tab.location.replace(url)
    } catch (e) {
      tab.close()
      setError(e.message)
    }
  }

  if (!patientId) return null

  return (

    <section className="health-manager">

      <div className="health-manager-heading">

        <FileText size={30}/>

        <div>
          <h2>Medical Reports</h2>
          <p>स्वास्थ्य रिपोर्ट तथा प्रेस्क्रिप्सन</p>
        </div>

      </div>

      <form
        onSubmit={upload}
        className="health-manager-form"
      >

        <label>Report name / रिपोर्टको नाम</label>

        <input
          value={title}
          maxLength={200}
          onChange={e => setTitle(e.target.value)}
          placeholder="e.g. Blood Test Report"
          required
        />

        <label>Document type / रिपोर्टको प्रकार</label>

        <select
          value={type}
          onChange={e => setType(e.target.value)}
        >
          <option value="prescription">
            Doctor Prescription
          </option>
          <option value="blood_test">
            Blood Test Report
          </option>
          <option value="hospital_report">
            Hospital Report
          </option>
          <option value="medicine_photo">
            Medicine Photo
          </option>
          <option value="other">
            Other Medical Document
          </option>
        </select>

        <div className="medical-upload-zone">

          <Upload size={36}/>

          <h3>Upload Medical Document</h3>

          <p>Photo or PDF - Maximum 4 MB</p>

          <input
            key={fileKey}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={e => setFile(e.target.files?.[0] || null)}
            required
          />

          {file && <strong>{file.name}</strong>}

        </div>

        <p className="health-manager-note">
          Fictional demo documents only.
          Do not upload real patient information.
        </p>

        <button type="submit" disabled={busy || !file}>

          <Upload size={20}/>

          {busy ? 'Uploading...' : 'Save Medical Report'}

        </button>

      </form>

      {error && (
        <p role="alert" style={{color:'#b42318'}}>
          {error}
        </p>
      )}

      {message && (
        <p role="status" style={{color:'#21865a'}}>
          {message}
        </p>
      )}

      <div className="health-manager-heading">

        <h3>Saved Medical Documents</h3>

        <button
          type="button"
          disabled={loading || busy}
          onClick={load}
        >
          <RefreshCw size={18}/>
        </button>

      </div>

      {loading && <p>Loading reports...</p>}

      {!loading && documents.length === 0 && (
        <p>No medical documents uploaded.</p>
      )}

      {documents.map(doc => (

        <article
          key={doc.id}
          className="medical-document-card"
        >

          <div className="health-manager-heading">
            <FileText size={28}/>
            <h3>{doc.title}</h3>
          </div>

          <p>{doc.document_type.replaceAll('_', ' ')}</p>

          {doc.ai_result && (
            <div className="scanner-summary">

              <h3>AI Medical Summary</h3>

              <p>{doc.ai_result.summary_nepali}</p>

              <details>
                <summary>English Summary</summary>
                <p>{doc.ai_result.summary_english}</p>
              </details>

              <h4>Important Information</h4>
              <p>{doc.ai_result.important_update}</p>

              <h4>Doctor Instructions</h4>
              <p>{doc.ai_result.doctor_instructions}</p>

              <h4>Follow-up</h4>
              <p>{doc.ai_result.follow_up}</p>

              {doc.ai_result.uncertainty && (
                <p>
                  Unclear: {doc.ai_result.uncertainty}
                </p>
              )}

              <small>
                AI-generated summary. Not medically verified.
              </small>

            </div>
          )}

          <small>
            {new Date(doc.created_at).toLocaleString(
              'en-NP',
              { timeZone: 'Asia/Kathmandu' }
            )}
          </small>

          <p>
            AI Analysis: {doc.analysis_status}
          </p>

          <p>
            {doc.verified ? 'Verified' : 'Not verified'}
          </p>

          <button
            type="button"
            onClick={() => view(doc.storage_path)}
          >
            <Eye size={18}/> View Original Report
          </button>

        </article>

      ))}

    </section>

  )
}


