import React, { useEffect, useState } from 'react'
import { UsersRound, ShieldCheck, RefreshCw } from 'lucide-react'
import { useApp } from '../ui'
import {
  getFamilyConnections,
  respondToFamilyAccess
} from '../services/familyService'

export default function FamilyConnections({ isPatient = false }) {

  const { t } = useApp()

  const [connections, setConnections] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true)
    setError('')

    try {
      setConnections(await getFamilyConnections())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function respond(id, approve) {
    setBusy(true)
    setError('')

    try {
      await respondToFamilyAccess(id, approve)
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card stack">

      <div className="row">
        <UsersRound size={25}/>
        <h3>{t('मेरो परिवार', 'My Family')}</h3>

        <button
          className="soft"
          disabled={loading || busy}
          onClick={load}
        >
          <RefreshCw size={17}/>
          {t('ताजा गर्नुहोस्', 'Refresh')}
        </button>
      </div>

      {loading && <p>Loading connections...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && connections.length === 0 && (
        <p>No family connections found.</p>
      )}

      {connections.map(connection => (
        <div
          className="family-connection"
          key={connection.connection_id}
        >

          <ShieldCheck size={28}/>

          <h3>
            {isPatient
              ? connection.family_name
              : connection.patient_name}
          </h3>

          <p>
            Relationship: {connection.relationship}
          </p>

          <strong>
            Status: {connection.status}
          </strong>

          {isPatient && (
            <div className="row">

              {connection.status === 'pending' && (
                <button
                  className="pill"
                  disabled={busy}
                  onClick={() =>
                    respond(connection.connection_id, true)
                  }
                >
                  Approve connection
                </button>
              )}

              {connection.status !== 'revoked' && (
                <button
                  className="soft"
                  disabled={busy}
                  onClick={() =>
                    respond(connection.connection_id, false)
                  }
                >
                  {connection.status === 'pending'
                    ? 'Decline'
                    : 'Revoke access'}
                </button>
              )}

            </div>
          )}

          {!isPatient && connection.status === 'pending' && (
            <p>Waiting for your parent's approval.</p>
          )}

          {connection.status === 'approved' && (
            <p>Family connection approved.</p>
          )}

        </div>
      ))}

    </section>
  )
}
