import { useCallAudio } from './services/useCallAudio'
import WeeklyMedicationReport from './components/WeeklyMedicationReport.jsx'
import MedicalPermission from './components/MedicalPermission.jsx'
import MedicalManagement from './components/MedicalManagement.jsx'
import { createUUID } from './services/uuid.js'
import React, {useEffect,useRef,useState} from 'react'
import {House,Phone,History,Pill,ChartNoAxesCombined,UsersRound,Settings as Gear,LogOut,PhoneOff,Clock3,HeartHandshake} from 'lucide-react'
import {useApp,Logo,Lang,Dialog,Check,Wave,Empty} from './ui'
import {unlock} from './voice'
import {unlockRingtone,startRingtone,stopRingtone} from './services/ringtone'
import CallMedicinePanel from './components/CallMedicinePanel.jsx'
import { supabase } from './services/supabase'
import VoiceCaretaker from './components/VoiceCaretaker.jsx'
import CallScheduler from './components/CallScheduler.jsx'
import MedicineList from './components/MedicineList.jsx'
import {dueCall,respondToCall,recentCalls,savedMemory} from './services/patientService.js'
import {formatNepal,nextScheduled,observationText} from './integrationLogic.js'

export default function LiveDashboard({patient,logout}){
  useCallAudio()
  const {lang,t,page,go,say,busy}=useApp()
  const [modal,setModal]=useState(null)
  const [rows,setRows]=useState([])
  const [memory,setMemory]=useState([])
  const [callError,setCallError]=useState('')
  const [memoryError,setMemoryError]=useState('')
  const [callLoading,setCallLoading]=useState(true)
  const [memoryLoading,setMemoryLoading]=useState(true)
  const [pollError,setPollError]=useState('')
  const [responding,setResponding]=useState(false)
  const [consent,setConsent]=useState(false)
  const current=useRef(null), responseLock=useRef(false), mounted=useRef(true)
  const tabs=[
    ['overview',House,t('गृह','Home')],
    ['meds',Pill,t('औषधि','Medicines')],
    ['calls',History,t('कल','Calls')],
    ['report',ChartNoAxesCombined,t('रिपोर्ट','Reports')],
    ['family',UsersRound,t('परिवार','Family')],
    ['settings',Gear,t('सेटिङ','Settings')]
  ]
  const key=tabs.some(x=>x[0]===page)?page:'overview'
  function setCall(value){
    current.current=value
    setModal(value)
    setConsent(false)
  }
  function closeCall(){
    setCall(null)
    refresh()
  }
  async function refresh(){
    const results=await Promise.allSettled([recentCalls(patient.id),savedMemory(patient.id)])
    if(!mounted.current)return
    setCallLoading(false);setMemoryLoading(false)
    if(results[0].status==='fulfilled'){setRows(results[0].value);setCallError('')}
    else setCallError(results[0].reason?.message||'Call history unavailable')
    if(results[1].status==='fulfilled'){setMemory(results[1].value);setMemoryError('')}
    else setMemoryError(results[1].reason?.message||'Health memory unavailable')
  }
  useEffect(()=>{
    mounted.current=true
    let alive=true,inFlight=false
    async function poll(){
      if(inFlight||current.current||responseLock.current)return
      inFlight=true
      try{
        const due=await dueCall(patient.id)
        if(!alive)return
        setPollError('')
        if(due&&!current.current&&!responseLock.current){
          const {data,error}=await supabase.rpc('get_medicine_call_details',{p_call_id:due.id})
          if(error) throw error
          if(!alive||current.current||responseLock.current)return
          const medicine=Array.isArray(data)?data[0]:data
          setCall({kind:'incoming',id:due.id,due:due.scheduled_at,jobId:due.job_id,medicine:medicine||null})
          refresh()
        }
      }catch(e){if(alive)setPollError(e.message||'Scheduled call check unavailable')}
      finally{inFlight=false}
    }
    poll();refresh()
    const poller=setInterval(poll,3000)
    const updater=setInterval(refresh,15000)
    return ()=>{alive=false;mounted.current=false;clearInterval(poller);clearInterval(updater)}
  },[patient.id])
  useEffect(()=>{
    const enable=()=>unlockRingtone().catch(()=>{})
    window.addEventListener('pointerdown',enable)
    window.addEventListener('keydown',enable)
    return ()=>{
      window.removeEventListener('pointerdown',enable)
      window.removeEventListener('keydown',enable)
      stopRingtone()
    }
  },[])

  function manual(){
    if(current.current||responseLock.current)return
    unlock()
    setCall({kind:'ready'})
  }
  async function accept(yes){
    if(responseLock.current||!current.current||(yes&&!consent))return
    const chosen=current.current
    stopRingtone()
    // The Answer button is the user's explicit gesture.
    unlock();unlockRingtone().catch(()=>{});responseLock.current=true;setResponding(true)
    try{
      if(chosen.kind==='incoming')await respondToCall(chosen.id,yes)
      if(!mounted.current)return
      if(yes){
        setCall({kind:'live',id:chosen.id,jobId:chosen.jobId,medicine:chosen.medicine,due:chosen.due,start:createUUID()})
      }else closeCall()
    }catch(e){if(mounted.current)say(e.message||'Could not respond to call')}
    finally{responseLock.current=false;if(mounted.current)setResponding(false)}
  }
  const upcoming=nextScheduled(rows)
  function history(){
    return <div className="card stack">
      <h3>{t('कल विवरण','Call history')}</h3>
      {callError?<p className="error" role="alert">{callError}</p>:callLoading?<p>{t('खोल्दैछ…','Loading…')}</p>:rows.length?
        rows.map(c=><div className="fact" key={c.id}><small>{formatNepal(c.scheduled_at,lang)}</small><strong>{c.status}</strong></div>):
        <Empty>{t('कुनै कल छैन।','No scheduled check-ins yet.')}</Empty>}
      <small>{t('कल उठाइएको स्थिति र कुराकानी सम्पन्न भएको स्थिति फरक हुन्।','An answered call is not proof that the AI conversation completed.')}</small>
    </div>
  }
  function notes(){
    return <section className="card stack">
      <h3>{t('महत्त्वपूर्ण स्वास्थ्य जानकारी','Saved health memory')}</h3>
      {memoryError?<p className="error" role="alert">{memoryError}</p>:memoryLoading?<p>{t('खोल्दैछ…','Loading…')}</p>:memory.length?
        memory.map((m,i)=><p className="memory-row" key={i}>{observationText(m.content)}</p>):
        <Empty>{t('पुष्टि गरिएको जानकारी छैन।','No unresolved health memory found.')}</Empty>}
      <small>{t('कलपछि ठीक भएको जानकारी मात्र छानेर राख्नुहोस्।','After a live call, review and confirm only important notes.')}</small>
    </section>
  }
  return <div className="dash shell live-dash">
    <header className="top"><Logo/><div className="row"><Lang/><button className="soft" disabled={busy} onClick={async()=>{if(current.current&&!confirm(t('कल बन्द गर्ने?','End the current call and discard unsaved notes?')))return;setCall(null);await logout()}}><LogOut size={18}/>{t('बाहिर','Log out')}</button></div></header>
    <div className="workspace">
      <aside className="rail"><div className="identity"><strong>{patient.full_name}</strong><small>{t('परीक्षण बिरामी','Test patient')}</small></div>
        {tabs.map(([id,Icon,label])=><button key={id} className={key===id?'selected':''} onClick={()=>go(id)}><Icon size={21}/>{label}</button>)}
      </aside>
      <main>
        <small>{t('पुरानो Supabase सँग जोडिएको · काल्पनिक विवरण मात्र','Connected to Supabase · fictional patient data only')}</small>
        {pollError&&<p className="banner" role="alert">{t('कलको समय जाँच्न सकिएन।','Scheduled call check failed:')} {pollError}</p>}
        <div key={key} className="fade stack live-content">
          {key==='overview'&&<>
            <div className="split"><h2>{t('नमस्ते, ','Namaste, ')}{patient.full_name}!</h2><small>{t('नेपाल समय','Nepal time')}</small></div>
            <div className="welcome card"><div><span className="tag"><Wave n={13}/>{t('सहारा AI','Sahara AI')}</span><h3>{t('तपाईंको स्वास्थ्य साथी','Your care companion')}</h3><p>{callError?t('अर्को कलको समय हेर्न मिलेन।','Next call unavailable.'):callLoading?t('खोल्दैछ…','Loading…'):upcoming?formatNepal(upcoming.scheduled_at,lang):t('नयाँ कलको समय राख्नुहोस्।','Schedule your next check-in.')}</p>
              <div className="row"><button className="pill" disabled={!!modal} onClick={manual}><Phone size={20}/>{t('सहारासँग कुरा गर्नुहोस्','Talk to Sahara')}</button><button className="soft" onClick={()=>go('calls')}><Clock3 size={18}/>{t('समय','Schedule')}</button></div>
            </div></div>
            <button className="soft" onClick={async()=>{const ok=await unlockRingtone(); if(ok){startRingtone();setTimeout(stopRingtone,2300)}else say("Audio blocked: check browser permissions")}}>Test call sound</button>{notes()}
          </>}
          {key==='meds'&&<div className="card"><MedicineList patientId={patient.id}/></div>}
          {key==='calls'&&<><h2>{t('कलहरू','AI calls')}</h2><button className="pill" disabled={!!modal} onClick={manual}><Phone size={19}/>{t('अहिले कुरा गर्नुहोस्','Talk now')}</button><div className="card"><CallScheduler/></div>{history()}</>}
          {key==='settings'&&<><h2>{t('सेटिङ','Settings')}</h2><div className="card stack"><strong>{patient.full_name}</strong><p>{t('खाताको विवरण Supabase बाट आएको छ।','This is the previously created Supabase patient account.')}</p><Lang/></div><MedicalPermission patientId={patient.id}/><div className="card"><CallScheduler/></div></>}
          {key==='report'&&<><h2>{t('स्वास्थ्य जानकारी','Health records')}</h2><WeeklyMedicationReport patientId={patient.id}/>{notes()}<MedicalManagement patientId={patient.id}/>{history()}<small>{t('औषधि खाएको प्रतिशत र विस्तृत रिपोर्ट अझै जोडिएको छैन।','Medication adherence and printable reports are not connected yet.')}</small></>}
          {key==='family'&&<><h2>{t('मेरो परिवार','My family')}</h2><div className="card stack"><HeartHandshake size={35}/><h3>{t('परिवार जोड्ने काम बाँकी छ।','Family integration is next.')}</h3><p>{t('अनुमति बिना कुनै स्वास्थ्य विवरण परिवारलाई पठाइँदैन।','No health records will be shared until real patient consent and family access policies are connected.')}</p></div></>}
        </div>
        <div className="foot"><small>{t('परीक्षणका लागि · यो डाक्टर होइन।','Prototype · Not a medical or emergency service.')}</small></div>
      </main>
    </div>
    {modal&&<LiveCall patientId={patient.id} modal={modal} consent={consent} onConsent={setConsent} responding={responding} respond={accept} close={closeCall}/>}
  </div>
}

function LiveCall({patientId,modal,consent,onConsent,responding,respond,close}){
  const {t,lang}=useApp()
  const incoming=modal.kind==='incoming',live=modal.kind==='live'
  const [sound,setSound]=useState(true)
  const [blocked,setBlocked]=useState(false)

  // saharaTimeoutV1
  const [secondsLeft,setSecondsLeft]=useState(40)

  useEffect(()=>{
    if(!incoming || responding || !modal.id)return

    let cancelled=false
    let timer
    let checking=false

    async function begin(){
      try{
        const {data,error}=await supabase.rpc(
          'start_call_ringing',
          {p_call_id:modal.id}
        )

        if(cancelled)return
        if(error)throw error

        if(!data){
          stopRingtone()
          close()
          return
        }

        const deadline=new Date(data).getTime()+40000

        async function tick(){
          if(cancelled || checking)return

          const remaining=Math.max(
            0,
            Math.ceil((deadline-Date.now())/1000)
          )

          setSecondsLeft(remaining)

          if(remaining===0){
            checking=true
            stopRingtone()
            setSound(false)

            try{
              const {data,error}=await supabase.rpc(
                'timeout_patient_call',
                {p_call_id:modal.id}
              )

              if(error)throw error

              if(data && !cancelled){
                clearInterval(timer)
                close()
              }
            }catch(e){
              console.error('Call timeout:',e.message)
            }finally{
              checking=false
            }
          }
        }

        timer=setInterval(tick,500)
        tick()

      }catch(e){
        stopRingtone()
        setSound(false)
        console.error('Call timer:',e.message)
      }
    }

    begin()

    return ()=>{
      cancelled=true
      clearInterval(timer)
      stopRingtone()
    }

  },[incoming,modal.id,responding])

  const answeredRef=useRef(false)

  useEffect(()=>{
    if(incoming && sound && !responding && !answeredRef.current){
      setBlocked(!startRingtone())
    }else{
      stopRingtone()
    }
    return ()=>stopRingtone()
  },[incoming,sound,responding])

  async function enableSound(){
    try{
      await unlockRingtone()
      setSound(true)
      if(incoming && !responding && !answeredRef.current)setBlocked(!startRingtone())
    }catch{}
  }
  function discard(){
    if(confirm(t('कल बन्द गर्ने? नराखिएका विवरण हट्नेछन्।','Close the call? Unsaved notes will be discarded.')))close()
  }
  return <Dialog className="call connected-call premium-call" label="Sahara AI" close={live||incoming||responding?null:close}>
    {!live?<div className="stack">
      <div className="call-brand">SAHARA AI</div>{incoming && <p role="timer">Answer within {secondsLeft}s</p>}
<div className={'premium-avatar '+(incoming?'pulse-ring':'')}>
  <div className="avatar-core">
    <img src="/cane.svg" alt="Sahara AI"/>
  </div>
</div>
      <h2>{incoming?t('तपाईंलाई फोन गर्दैछ…','Sahara is calling…'):t('सहारासँग कुरा गर्नुहोस्','Talk to Sahara')}</h2>
      {incoming&&<small>{formatNepal(modal.due,lang)}</small>}
      {modal.medicine ? <CallMedicinePanel patientId={patientId} medicineId={modal.medicine.medicine_id} due={modal.due}/> : <p>{t('स्वास्थ्य, निद्रा, खाना र आजको हालखबर','Health, sleep, meals and daily wellbeing')}</p>}
      <Check checked={consent} disabled={responding} onChange={e=>onConsent(e.target.checked)} label={t('परीक्षणका लागि आवाज र स्वास्थ्य विवरण Gemini मा पठाउन म सहमत छु।','I consent to sending fictional patient context and my voice/transcript to Gemini for this check-in and short-note extraction.')}/>
      <div className="controls">
        <button disabled={responding} onClick={()=>{answeredRef.current=true;setSound(false);stopRingtone();incoming?respond(false):close()}}><i><PhoneOff/></i>{t('काट्नुहोस्','Decline')}</button>
        <button disabled={!consent||responding} className="accept" onClick={()=>{answeredRef.current=true;setSound(false);stopRingtone();respond(true)}}><i><Phone/></i>{responding?t('जोडिँदैछ…','Connecting…'):t('उठाउनुहोस्','Answer')}</button>
      </div>
      {incoming && (
        <button className="soft ring-toggle"
          onClick={()=>sound&&!blocked?setSound(false):enableSound()}>
          {sound && !blocked
            ? t('घण्टी बन्द गर्नुहोस्','Silence ringtone')
            : t('घण्टी बजाउनुहोस्','Play ringtone')}
        </button>
      )}
    </div>:<>
      <div className="active-call-heading">
        <div className="premium-avatar">
          <div className="avatar-core">
            <img src="/cane.svg" alt="Sahara AI"/>
          </div>
        </div>
        <h2>Sahara AI</h2>
        <p>{t('तपाईंको स्वास्थ्य साथी','Your care companion')}</p>
      </div>
      <VoiceCaretaker patientId={patientId} callId={modal.id} reminder={modal.medicine} due={modal.due} startRequest={modal.start}/>
      <button className="soft full close-live" onClick={discard}>{t('ड्यासबोर्डमा फर्कनुहोस्','Return to dashboard')}</button>
      <small>{t('नराखिएका विवरण बन्द गर्दा हट्नेछन्।','Review and save any important notes before closing.')}</small>
    </>}
  </Dialog>
}



