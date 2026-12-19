import React, { useState, useEffect } from 'react'
import {
  Camera, Upload, ScanLine, Pill,
  AlertCircle, RefreshCw, X
} from 'lucide-react'

import { scanMedicine } from '../services/medicineScanner'

export default function MedicineScanner() {

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [report, setReport] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {

    if (!file) {
      setPreview('')
      return
    }

    const url = URL.createObjectURL(file)
    setPreview(url)

    return () => URL.revokeObjectURL(url)

  }, [file])

  function selectPhoto(event) {

    const selected = event.target.files?.[0]

    if (!selected || busy) return

    setError('')
    setReport(null)

    if (!['image/jpeg', 'image/png', 'image/webp']
        .includes(selected.type)) {
      setError('Please select JPG, PNG or WEBP.')
      return
    }

    if (selected.size > 4 * 1024 * 1024) {
      setError('Photo must be smaller than 4 MB.')
      return
    }

    setFile(selected)
    event.target.value = ''

  }

  async function analyze() {

    if (!file || busy) return

    setBusy(true)
    setError('')
    setReport(null)

    try {

      const result = await scanMedicine(file)
      setReport(result)

    } catch (e) {

      setError(e.message || 'Unable to scan medicine.')

    } finally {

      setBusy(false)

    }
  }

  function reset() {

    setFile(null)
    setReport(null)
    setError('')

  }

  const fields = [
    ['strength', 'Strength / शक्ति'],
    ['form', 'Medicine type / प्रकार'],
    ['prescribed_dose', 'Prescribed dose / मात्रा'],
    ['timing', 'Taking time / समय'],
    ['instructions', 'Instructions / निर्देशन'],
    ['expiry_date', 'Expiry date'],
    ['uncertainty', 'Unclear information']
  ]

  return (

    <section className="scanner-panel">

      <div className="scanner-heading">
        <ScanLine size={30}/>
        <div>
          <h2>AI Medicine Scanner</h2>
          <p>औषधिको फोटोबाट जानकारी लिनुहोस्।</p>
        </div>
      </div>

      <p className="scanner-notice">
        Demo only. Use fictional prescriptions
        or non-personal medicine packaging photos.
      </p>

      {!preview && (

        <div className="scanner-upload">

          <Camera size={48}/>

          <h3>औषधिको फोटो खिच्नुहोस्</h3>

          <p>Medicine packaging or prescription</p>

          <label className="scanner-button">

            <Camera size={22}/>
            Take Photo

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={selectPhoto}
              hidden
            />

          </label>

          <label className="scanner-secondary">

            <Upload size={20}/>
            Upload Photo

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={selectPhoto}
              hidden
            />

          </label>

        </div>

      )}

      {preview && (

        <div className="scanner-preview">

          <img
            src={preview}
            alt="Selected medicine document"
          />

          <button
            className="scanner-secondary"
            disabled={busy}
            onClick={reset}
          >
            <X size={18}/> Remove Photo
          </button>

        </div>

      )}

      {file && !report && (

        <button
          className="scanner-button"
          disabled={busy}
          onClick={analyze}
        >

          <ScanLine size={22}/>

          {busy
            ? 'AI is reading your medicine...'
            : 'Analyze with AI'}

        </button>

      )}

      {busy && (

        <div className="scanner-loading">
          <RefreshCw size={30}/>
          <p>औषधिको जानकारी पढ्दै छ...</p>
        </div>

      )}

      {error && (

        <div className="scanner-warning" role="alert">
          <AlertCircle size={22}/>
          {error}
        </div>

      )}

      {report && (

        <div className="scanner-results">

          <h2>Medicine Scan Report</h2>

          <p>{report.document_type.replaceAll('_', ' ')}</p>

          {report.summary_nepali && (
            <div className="scanner-summary">
              <strong>AI Summary</strong>
              <p>{report.summary_nepali}</p>
            </div>
          )}

          {!report.medicines?.length && (
            <p>No readable medicine information found.</p>
          )}

          {(report.medicines || []).map((med, index) => (

            <article
              className="scanner-medicine"
              key={index}
            >

              <div className="scanner-heading">
                <Pill size={30}/>
                <h2>{med.name}</h2>
              </div>

              <span className="scanner-unverified">
                AI extracted - Not verified
              </span>

              {fields.map(([key, label]) => (

                <div className="scanner-field" key={key}>
                  <span>{label}</span>
                  <strong>
                    {med[key] || 'Not detected'}
                  </strong>
                </div>

              ))}

              {med.visible_text && (
                <details>
                  <summary>Read extracted text</summary>
                  <p>{med.visible_text}</p>
                </details>
              )}

            </article>

          ))}

          <div className="scanner-warning">
            <AlertCircle size={24}/>
            Verify the information against the original
            prescription before using it for reminders.
          </div>

          <button
            className="scanner-button"
            onClick={reset}
          >
            <Camera size={22}/>
            Scan Another Medicine
          </button>

        </div>

      )}

    </section>

  )
}
