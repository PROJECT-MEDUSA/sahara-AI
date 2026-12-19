import MedicineList from './components/MedicineList.jsx'
import MedicalManagement from './components/MedicalManagement.jsx'
import React, { useEffect, useState } from 'react'
import {
  House, UsersRound, Pill, ChartNoAxesCombined,
  History, PhoneCall, Settings, LogOut,
  ShieldCheck, UserRound, HeartPulse, RefreshCw
} from 'lucide-react'

import { useApp, Lang, Wave } from './ui'
import FamilyConnections from './components/FamilyConnections'
import FamilyCallScheduler from './components/FamilyCallScheduler'
import FamilyHealthReports from './components/FamilyHealthReports'
import { getFamilyConnections } from './services/familyService'

export default function FamilyDashboard({ user, logout }) {

  const { t, page, go, busy } = useApp()

  const [parents, setParents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const name = user?.user_metadata?.full_name || user?.email

  async function refresh() {
    setLoading(true)
    setError('')

    try {
      const rows = await getFamilyConnections()

      setParents(
        rows.filter(row => row.status === 'approved')
      )

    } catch (e) {
      setParents([])
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [page, user?.id])

  const tabs = [
    ['overview', House, t('गृह','Home')],
    ['meds', Pill, t('औषधि','Medicines')],
    ['calls', History, t('कल','Calls')],
    ['report', ChartNoAxesCombined, t('रिपोर्ट','Reports')],
    ['family', UsersRound, t('परिवार','Family')],
    ['settings', Settings, t('सेटिङ','Settings')]
  ]

  const current = tabs.some(x => x[0] === page)
    ? page : 'overview'

  function parentCards() {

    if (loading) return <p>Loading connections...</p>

    if (error) return <p role="alert">{error}</p>

    if (!parents.length) {
      return (
        <div className="card stack">
          <UsersRound size={32}/>
          <h3>No approved parent connection</h3>

          <button
            className="soft"
            onClick={()=>go('family')}
          >
            View family connections
          </button>
        </div>
      )
    }

    return parents.map(parent => (

      <section
        className="card verified-parent stack"
        key={parent.connection_id}
      >

        <div className="parent-profile">

          <div className="parent-avatar">
            <UserRound size={35}/>
          </div>

          <div>
            <h2>{parent.patient_name}</h2>
            <p>Connected parent</p>

            <span className="verified-label">
              <ShieldCheck size={17}/>
              Verified connection
            </span>
          </div>

        </div>

        <div className="family-actions">

          <button onClick={()=>go('calls')}>
            <PhoneCall size={26}/>
            <strong>Schedule AI Call</strong>
          </button>

          <button onClick={()=>go('meds')}>
            <Pill size={26}/>
            <strong>Medicines</strong>
          </button>

          <button onClick={()=>go('report')}>
            <HeartPulse size={26}/>
            <strong>Health Updates</strong>
          </button>

          <button onClick={()=>go('family')}>
            <UsersRound size={26}/>
            <strong>Family Access</strong>
          </button>

        </div>

      </section>

    ))
  }

  return (

    <div className="dash shell">

      <header className="top">

        <button
          className="logo"
          onClick={()=>go('overview')}
        >
          <img src="/cane.svg" alt=""/>
          सहारा <span>AI</span>
        </button>

        <div className="row">

          <Lang/>

          <button
            className="soft"
            disabled={busy}
            onClick={logout}
          >
            <LogOut size={18}/>
            {t('बाहिर','Log out')}
          </button>

        </div>

      </header>

      <div className="workspace">

        <aside className="rail">

          <div className="identity">
            <strong>{name}</strong>
            <small>Family member</small>
          </div>

          {tabs.map(([id,Icon,label])=>(

            <button
              key={id}
              className={current===id?'selected':''}
              onClick={()=>go(id)}
            >
              <Icon size={21}/>
              {label}
            </button>

          ))}

        </aside>

        <main>

          <div className="fade stack">

            {current==='overview' && (
              <>
                <h2>Namaste, {name}!</h2>

                <div className="welcome card">

                  <div>

                    <span className="tag">
                      <Wave n={13}/> Sahara AI
                    </span>

                    <h3>Far apart, always close.</h3>

                    <p>
                      Stay connected with your loved ones.
                    </p>

                    <button
                      className="pill"
                      onClick={()=>go('calls')}
                    >
                      <PhoneCall size={20}/>
                      Schedule AI Call
                    </button>

                  </div>

                </div>

                <div className="split">

                  <h3>Your connected parents</h3>

                  <button
                    className="soft"
                    disabled={loading}
                    onClick={refresh}
                  >
                    <RefreshCw size={17}/>
                    Refresh
                  </button>

                </div>

                {parentCards()}

              </>
            )}

            {current==='family' && (
              <FamilyConnections/>
            )}

            {current==='calls' && (
              <FamilyCallScheduler/>
            )}

            {current==='meds' && (
              <>
                <h2>Medicines</h2>

                {parentCards()}

                {!loading && !error && parents.map(parent => (
  <section className="card stack" key={parent.patient_id}>
    <h2>{parent.patient_name}</h2>
    <MedicineList
      key={parent.patient_id}
      patientId={parent.patient_id}
      familyMode={true}
    />
  </section>
))}
              </>
            )}

            {current==='report' && (
              <>
  <FamilyHealthReports key={user?.id}/>

  {loading && <p>Loading medical records...</p>}

  {error && <p role="alert">{error}</p>}

  {!loading && !error && parents.map(parent => (
    <section
      className="card stack"
      key={parent.patient_id}
    >
      <h2>{parent.patient_name}</h2>

      <MedicalManagement
        patientId={parent.patient_id}
      />
    </section>
  ))}
</>
            )}

            {current==='settings' && (

              <div className="card stack">

                <h2>Account Settings</h2>
                <h3>{name}</h3>
                <p>{user?.email}</p>
                <small>Family account</small>

                <Lang/>

              </div>

            )}

          </div>

        </main>

      </div>

    </div>

  )
}


