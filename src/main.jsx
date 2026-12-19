import FamilyConnections from './components/FamilyConnections'
import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Context, paths } from './ui'
import Landing from './Landing'
import AuthScreen from './AuthScreen'
import LiveDashboard from './LiveDashboard'
import FamilyDashboard from './FamilyDashboard'
import Call, { unlock } from './Call'
import { supabase } from './services/supabase.js'
import { loadDemoPatient } from './services/patientService.js'
import './style.css'
import './app.css'
import './auth-screen.css'
import './integration.css'

const emptySample = { me:null,parent:null,calls:[],meds:[],doses:[],links:[],notes:[],live:false }

function App() {
  const [lang,setLang] = useState(localStorage.getItem('lang') === '1' ? 1 : 0)
  const t = (ne,en) => lang ? en : ne
  const [page,pageTo] = useState(location.hash.slice(1))
  const [session,setSession] = useState(null)
  const [patient,setPatient] = useState(null)
  const [loading,setLoading] = useState(!!supabase)
  const [busy,setBusy] = useState(false)
  const [sample,setSample] = useState(false)
  const [toast,show] = useState('')
  const [patientError,setPatientError] = useState('')
  const timer = useRef(null)
  const authId = session?.user?.id
  function say(message) {
    clearTimeout(timer.current)
    show(message)
    timer.current = setTimeout(()=>show(''),6500)
  }
  function go(route) {
    const normalized = route
    if (paths[normalized] === undefined) return
    location.hash = paths[normalized]
    pageTo(paths[normalized])
    window.scrollTo(0,0)
  }
  useEffect(()=>{
    localStorage.setItem('lang',String(lang))
    localStorage.setItem('sahara-lang',lang?'en':'ne')
    document.documentElement.lang=lang?'en':'ne'
  },[lang])
  useEffect(()=>{
    const change=()=>pageTo(location.hash.slice(1))
    window.addEventListener('hashchange',change)
    const warm=()=>unlock()
    document.addEventListener('pointerdown',warm,{once:true})
    if(!supabase) return ()=>{
      window.removeEventListener('hashchange',change)
      document.removeEventListener('pointerdown',warm)
    }
    let mounted=true
    let activeId=null
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{
      if(!mounted)return
      const nextId=next?.user?.id || null
      if(nextId!==activeId){
        activeId=nextId
        setPatient(null)
        setPatientError('')
        if(nextId)setSample(false)
      }
      setSession(next)
      setLoading(false)
    })
    return ()=>{
      mounted=false
      subscription.unsubscribe()
      window.removeEventListener('hashchange',change)
      document.removeEventListener('pointerdown',warm)
      clearTimeout(timer.current)
    }
  },[])
  useEffect(()=>{
    setPatient(null);setPatientError('')
    if(!authId)return
    let active=true
    loadDemoPatient().then(row=>{
      if(active)setPatient({row,authId})
    }).catch(e=>{
      if(active)setPatientError(e.message || 'Patient profile unavailable')
    })
    return ()=>{active=false}
  },[authId])
  async function act(op,body={}) {
    if(!['login','logout','register'].includes(op))return null
    if(!supabase){
      say(t('पहिले .env.local मिलाउनुहोस्।','Configure .env.local with your original public Supabase settings first.'))
      return null
    }
    if(busy)return null
    setBusy(true)
    try {
      if(op==='register'){
        const name = String(body.full_name || '').trim()
        if(!name) throw new Error('Full name is required.')
        const {data,error}=await supabase.auth.signUp({
          email:body.email.trim(),
          password:body.password,
          options:{
            data:{
              full_name:name,
              account_type:'family'
            },
            emailRedirectTo:window.location.origin
          }
        })
        if(error)throw error
        say(data.session?'Account created.':'Check your email to confirm your account.')
        return data
      }
      if(op==='login'){
        const {data,error}=await supabase.auth.signInWithPassword({email:body.email.trim(),password:body.password})
        if(error)throw error
        setSample(false)
        return data
      }
      const {error}=await supabase.auth.signOut()
      if(error)throw error
      go('home')
      return true
    }catch(e){
      say(e.message || t('जडान भएन।','Connection failed.'))
      return null
    }finally{setBusy(false)}
  }
  const readyPatient = patient && authId && patient.authId === authId ? patient.row : null
  if (loading) return <main className="shell live-loading"><h2>Sahara AI</h2><p>{t('जडान हुँदैछ…','Connecting…')}</p></main>
  return <Context.Provider value={{
    lang,t,setLang,page,go,act,busy,say,data:emptySample,me:readyPatient?{id:readyPatient.id,name:readyPatient.full_name,role:'parent'}:null,parent:null,active:null,
    start:()=>{unlock();setSample(true)}
  }}>
    {authId ? session?.user?.user_metadata?.account_type==='family' ? <FamilyDashboard key={authId} user={session.user} logout={()=>act('logout')}/> : readyPatient ?
      <>
  <LiveDashboard key={authId} patient={readyPatient} logout={()=>act('logout')} />
  {page === 'family' && (
    <div className="patient-family-panel">
      <FamilyConnections isPatient={true}/>
    </div>
  )}
</>
      : <main className="shell live-loading stack">
          <h2>Sahara AI</h2>
          <p role="status">{patientError||t('परीक्षण बिरामीको विवरण खोल्दैछ…','Loading your fictional patient profile…')}</p>
          <button className="soft" onClick={()=>act('logout')} disabled={busy}>{t('बाहिर','Log out')}</button>
        </main>
      : ['login','register'].includes(page) ? <AuthScreen key={page} register={page==="register"}/> : <Landing/>}
    {sample&&!authId&&<Call sample ring close={()=>setSample(false)}/>}
    {toast&&<aside className="toast" role="status">{toast}</aside>}
  </Context.Provider>
}
createRoot(document.getElementById('root')).render(<App/>)



