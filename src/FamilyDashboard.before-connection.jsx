import React from 'react'
import {
  House,
  UsersRound,
  Pill,
  ChartNoAxesCombined,
  History,
  PhoneCall,
  Settings,
  LogOut,
  HeartHandshake,
  Clock3
} from 'lucide-react'

import { useApp, Lang, Wave } from './ui'

export default function FamilyDashboard({ user, logout }) {

  const { t, page, go, busy } = useApp()

  const name = user?.user_metadata?.full_name || user?.email

  const tabs = [
    ['overview', House, t('गृह', 'Home')],
    ['meds', Pill, t('औषधि', 'Medicines')],
    ['calls', History, t('कल', 'Calls')],
    ['report', ChartNoAxesCombined, t('रिपोर्ट', 'Reports')],
    ['family', UsersRound, t('परिवार', 'Family')],
    ['settings', Settings, t('सेटिङ', 'Settings')]
  ]

  const current = tabs.some(x => x[0] === page)
    ? page
    : 'overview'

  function connectionRequired() {
    return (
      <div className="card stack">
        <HeartHandshake size={36}/>
        <h3>
          {t('अभिभावकसँग जोडिनुहोस्',
             'Connect with your parent')}
        </h3>
        <p>
          {t('अभिभावकको अनुमति आवश्यक छ।',
             'Parent approval is required before accessing health data.')}
        </p>
        {current !== 'family' && (
          <button
            className="soft"
            onClick={() => go('family')}
          >
            <UsersRound size={18}/>
            {t('परिवार', 'Family')}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="dash shell">

      <header className="top">

        <button
          className="logo"
          onClick={() => go('overview')}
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
            {t('बाहिर', 'Log out')}
          </button>
        </div>

      </header>

      <div className="workspace">

        <aside className="rail">

          <div className="identity">
            <strong>{name}</strong>
            <small>
              {t('परिवार सदस्य', 'Family member')}
            </small>
          </div>

          {tabs.map(([id, Icon, label]) => (
            <button
              key={id}
              className={current === id ? 'selected' : ''}
              onClick={() => go(id)}
            >
              <Icon size={21}/>
              {label}
            </button>
          ))}

        </aside>

        <main>

          <div className="fade stack">

            {current === 'overview' && (
              <>
                <h2>
                  {t('नमस्ते, ', 'Namaste, ')}
                  {name}!
                </h2>

                <div className="welcome card">
                  <div>

                    <span className="tag">
                      <Wave n={13}/>
                      Sahara AI
                    </span>

                    <h3>
                      {t('टाढा भए पनि, साथ सधैँ।',
                         'Far apart, always close.')}
                    </h3>

                    <p>
                      {t('आफ्ना प्रियजनको ख्याल राख्नुहोस्।',
                         'Stay connected with your loved ones.')}
                    </p>

                    <button
                      className="pill"
                      onClick={() => go('family')}
                    >
                      <UsersRound size={20}/>
                      Connect with parent
                    </button>

                  </div>
                </div>

                <h3>Your connected parents</h3>

                {connectionRequired()}

                <div className="cards">

                  <button
                    className="card stack"
                    onClick={() => go('calls')}
                  >
                    <PhoneCall size={28}/>
                    <h3>AI Calls</h3>
                    <small>Schedule and review calls</small>
                  </button>

                  <button
                    className="card stack"
                    onClick={() => go('meds')}
                  >
                    <Pill size={28}/>
                    <h3>Medicines</h3>
                    <small>Medicine management</small>
                  </button>

                  <button
                    className="card stack"
                    onClick={() => go('report')}
                  >
                    <ChartNoAxesCombined size={28}/>
                    <h3>Health Reports</h3>
                    <small>Health information</small>
                  </button>

                </div>
              </>
            )}

            {current === 'family' && (
              <>
                <h2>My Family</h2>
                {connectionRequired()}
                <p>
                  Secure family connection is not enabled yet.
                </p>
              </>
            )}

            {current === 'meds' && (
              <>
                <h2>Medicines</h2>
                {connectionRequired()}
              </>
            )}

            {current === 'calls' && (
              <>
                <h2>AI Call Scheduling</h2>
                {connectionRequired()}
              </>
            )}

            {current === 'report' && (
              <>
                <h2>Health Reports</h2>
                {connectionRequired()}
              </>
            )}

            {current === 'settings' && (
              <>
                <h2>Account Settings</h2>

                <div className="card stack">
                  <h3>{name}</h3>
                  <p>{user?.email}</p>
                  <small>Family account</small>
                  <Lang/>
                </div>
              </>
            )}

          </div>

        </main>

      </div>

    </div>
  )
}
