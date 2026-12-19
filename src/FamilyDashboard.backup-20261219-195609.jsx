import React from 'react'
import { Users, HeartPulse, PhoneCall, LogOut } from 'lucide-react'
import { useApp } from './ui'

export default function FamilyDashboard({ user, logout }) {
  const { t } = useApp()
  const name = user?.user_metadata?.full_name || user?.email

  return (
    <main className="family-dashboard">
      <header className="family-header">
        <h2>Sahara AI</h2>
        <button onClick={logout}>
          <LogOut size={18}/> {t('बाहिर','Log out')}
        </button>
      </header>

      <section className="family-welcome">
        <Users size={36}/>
        <h1>{t('नमस्ते','Welcome')}, {name}</h1>
        <p>{t('परिवारको हेरचाह','Family care dashboard')}</p>
      </section>

      <section className="family-card">
        <HeartPulse size={28}/>
        <h2>{t('अभिभावकसँग जोडिनुहोस्','Connect with your parent')}</h2>
        <p>Parent approval is required before health information becomes available.</p>
        <p>Connection requests will be enabled in the next phase.</p>
      </section>

      <section className="family-card">
        <PhoneCall size={28}/>
        <h2>AI Call Scheduling</h2>
        <p>Available after your parent approves access.</p>
      </section>
    </main>
  )
}
