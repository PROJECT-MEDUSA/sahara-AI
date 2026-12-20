import { supabase } from '../services/supabase'
import { unlockRingtone, playConnectedSound, playEndedSound } from '../services/ringtone'
import CallMedicinePanel from './CallMedicinePanel.jsx'
import { createUUID } from '../services/uuid.js'
import React, { useState, useRef, useEffect } from 'react'
import { startLiveVoice, stopLiveVoice } from '../services/geminiLive.js'
import { Wave } from '../ui.jsx'
import { Phone, PhoneOff } from 'lucide-react'
import { saveHealthMemory } from '../services/healthMemory.js'
import { analyzeHealthCall } from '../services/extractHealthMemory.js'
import { getAutoReportPermission, saveAutoHealthReport } from '../services/familyReportService.js'

export default function VoiceCaretaker({ startRequest, patientId, callId, reminder, due }) {

  const patientSpoke=useRef(false)
  const [status, setStatus] = useState('Ready')
  const [active, setActive] = useState(false)
  const [busy, setBusy] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [observations, setObservations] = useState([])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const connection = useRef(null)
  const transcript = useRef('')
  const reportRequestId = useRef(null)
  const starting = useRef(false)
  const mounted = useRef(true)
  const lastRequest = useRef(null)
  const extracting = useRef(false)
  const savingLock = useRef(false)

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
      connection.current?.stop()
      stopLiveVoice()
      transcript.current = ''
    }
  }, [])

  function receiveTranscript(role, text) {

    if (!mounted.current) return
    if(role === 'patient' && text?.trim()) patientSpoke.current=true

    if (text && transcript.current.length < 12000) {
      transcript.current =
        (transcript.current + '\n' + role + ': ' + text).slice(0, 12000)
    }
  }

  async function processHealthMemory() {

    if (extracting.current || !mounted.current) return

    const patientText = transcript.current.trim()

    if (!patientText || !patientSpoke.current) {
      setMessage('कुनै नयाँ जानकारी छैन।')
      return
    }

    extracting.current = true
    setProcessing(true)
    setMessage('स्वास्थ्य जानकारी हेर्दै छ...')

    try {

      const analysis = await analyzeHealthCall(patientText)
      const results = reminder ? [] : (analysis.observations || [])

      let reportMessage = ''
      try {

      const permission = await getAutoReportPermission()

      if (permission) {

        if (!analysis.family_report) {
          throw new Error('Family report missing from AI response')
        }

        if (!reportRequestId.current) {
          reportRequestId.current = createUUID()
        }

        await saveAutoHealthReport(
          analysis.family_report,
          reportRequestId.current
        )

        reportMessage = 'Family health report shared automatically.'
      }
      } catch(e) { reportMessage = 'Report not shared: ' + e.message }

      if (!mounted.current) return

      setObservations(
        results.map(item => ({
          ...item,
          selected: false,
          saved: false,
          requestId: createUUID()
        }))
      )

      if (!reportMessage.startsWith('Report not shared')) transcript.current = ''

      setMessage(
        reportMessage || (results.length
          ? 'महत्त्वपूर्ण जानकारी जाँच गर्नुहोस्।'
          : 'कुनै नयाँ स्वास्थ्य जानकारी छैन।')
      )

    } catch (error) {

      if (mounted.current) {
        setMessage(error.message || 'Report processing failed. Please retry.')
      }

    } finally {

      extracting.current = false

      if (mounted.current) {
        setProcessing(false)
      }
    }
  }

  async function start() {

    if (
      starting.current ||
      connection.current ||
      extracting.current ||
      savingLock.current
    ) return

    starting.current = true
    patientSpoke.current=false
    unlockRingtone().catch(()=>{})
    setBusy(true)
    setMessage('')
    setObservations([])
    transcript.current = ''

    reportRequestId.current = createUUID()
    let endedDuringSetup = false

    try {

      const target=reminder||null
      const voice = await startLiveVoice(

        newStatus => {

          if (!mounted.current) return

          setStatus(newStatus)

          if (
            /ended|disconnected|failed|error|timed out/i
              .test(newStatus)
          ) {
            endedDuringSetup = true
            connection.current = null
            setActive(false)
            processHealthMemory()
          }
        },

        receiveTranscript, target, callId
      )

      if (!mounted.current || endedDuringSetup) {
        voice.stop()
        return
      }

      connection.current = voice
      playConnectedSound()
      setActive(true)

    } catch (error) {

      if (mounted.current) {
        setStatus(error.message)
        setActive(false)
      }

    } finally {

      starting.current = false

      if (mounted.current) {
        setBusy(false)
      }
    }
  }

  useEffect(() => {

    if (
      startRequest &&
      lastRequest.current !== startRequest
    ) {
      lastRequest.current = startRequest
      start()
    }

  }, [startRequest])

  function end() {
    playEndedSound()

    connection.current?.stop()
    connection.current = null

    setActive(false)
    setStatus('Call ended')

    processHealthMemory()
  }

  function updateObservation(index, changes) {

    setObservations(previous =>
      previous.map((item, i) =>
        i === index
          ? { ...item, ...changes }
          : item
      )
    )
  }

  async function saveSelected() {

    if (savingLock.current) return

    const selected = observations.filter(
      item => item.selected && !item.saved
    )

    if (!selected.length) return

    savingLock.current = true
    setSaving(true)

    let count = 0

    try {

      for (const item of selected) {

        await saveHealthMemory(
          item.description,
          item.reported_change,
          true,
          item.requestId
        )

        count++

        if (mounted.current) {
          setObservations(previous =>
            previous.map(row =>
              row.requestId === item.requestId
                ? { ...row, saved: true }
                : row
            )
          )
        }
      }

      setMessage(
        `${count} स्वास्थ्य जानकारी सुरक्षित राखियो।`
      )

    } catch (error) {

      setMessage(
        `${count} जानकारी राखियो। बाँकी राख्न फेरि प्रयास गर्नुहोस्।`
      )

    } finally {

      savingLock.current = false

      if (mounted.current) {
        setSaving(false)
      }
    }
  }

  const changeLabels = {
    new: 'नयाँ समस्या',
    improving: 'पहिलाभन्दा राम्रो',
    unchanged: 'उस्तै छ',
    worsening: 'पहिलाभन्दा गाह्रो',
    resolved: 'अहिले समस्या छैन',
    unknown: 'थाहा छैन'
  }

  return (

    <section className="voice-caretaker">

      <div className="round"><img src="/cane.svg" alt="" /></div>
      <Wave n={19} on={active && /speaking/i.test(status)} />

      <h2>सहारा AI</h2>

      <p>तपाईंको स्वास्थ्य साथी</p>

      <p role="status">{status}</p>{reminder && patientId && <CallMedicinePanel patientId={patientId} medicineId={reminder.medicine_id} due={due}/>}

      {active ? (

        <button
          className="decline"
          onClick={end}
        >
          <PhoneOff size={20} /> कुरा सक्नुहोस्
        </button>

      ) : (

        <button
          disabled={
            busy ||
            processing ||
            saving ||
            observations.some(item => !item.saved)
          }
          onClick={start}
        >
          <Phone size={20} />
          {busy
            ? 'जोडिँदै छ...'
            : 'सहारा AI सँग कुरा गर्नुहोस्'}
        </button>

      )}

      {processing && (
        <p>महत्त्वपूर्ण जानकारी हेर्दै छ...</p>
      )}

      {!active && !busy && !processing &&
        transcript.current && (
          <button onClick={processHealthMemory}>
            फेरि प्रयास गर्नुहोस्
          </button>
      )}

      {!active && !busy && observations.length > 0 && (

        <div className="memory-card">

          <h3>आजको स्वास्थ्य जानकारी</h3>

          {observations.map((item, index) => (

            <div
              className="health-summary-item"
              key={item.requestId}
            >

              <textarea
                value={item.description}
                maxLength={500}
                disabled={item.saved || saving}
                onChange={e => updateObservation(index, {
                  description: e.target.value,
                  selected: false,
                  requestId: createUUID()
                })}
              />

              <select
                value={item.reported_change}
                disabled={item.saved || saving}
                onChange={e => updateObservation(index, {
                  reported_change: e.target.value,
                  selected: false,
                  requestId: createUUID()
                })}
              >
                {Object.entries(changeLabels).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  )
                )}
              </select>

              <label className="confirmation">

                <input
                  type="checkbox"
                  checked={item.selected || item.saved}
                  disabled={
                    item.saved ||
                    saving ||
                    !item.description.trim() ||
                    item.description.trim().split(/\s+/).length > 30
                  }
                  onChange={e => updateObservation(index, {
                    selected: e.target.checked
                  })}
                />

                {item.saved
                  ? 'सुरक्षित राखियो'
                  : 'यो जानकारी ठीक छ।'}

              </label>

            </div>

          ))}

          <button
            disabled={
              saving ||
              !observations.some(
                item => item.selected && !item.saved
              )
            }
            onClick={saveSelected}
          >
            {saving
              ? 'राख्दै छ...'
              : 'जानकारी राख्नुहोस्'}
          </button>

          <button
            disabled={saving}
            onClick={() => {
              setObservations([])
              transcript.current = ''
              setMessage('')
            }}
          >
            बाँकी जानकारी नराख्नुहोस्
          </button>

        </div>

      )}

      {!active && <p role="status">{message}</p>}

      <small>
        परीक्षणका लागि बनाइएको AI। यो डाक्टर होइन।
      </small>

    </section>
  )
}
