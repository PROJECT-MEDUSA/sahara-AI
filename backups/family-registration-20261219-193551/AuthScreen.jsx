import React,{useState} from 'react';
import {ArrowLeft,ArrowRight,Eye,EyeOff} from 'lucide-react';
import {Lang,useApp,value} from './ui';
export default function AuthScreen(){
 const {t,go,act,busy}=useApp();
 const [visible,setVisible]=useState(false);
 const [large,setLarge]=useState(()=>localStorage.getItem('sahara-z')==='1.36'),[contrast,setContrast]=useState(()=>localStorage.getItem('sahara-hc')==='1'),[vision,setVision]=useState(()=>localStorage.getItem('sahara-color-friendly')==='1');
 function pref(key,val,set){localStorage.setItem(key,val);set(key==='sahara-z'?val==='1.36':val==='1');}
 return <div className={'sahara-auth '+(large?'auth-large ':'')+(contrast?'auth-contrast ':'')+(vision?'auth-vision':'')}>
  <aside className="auth-art">
   <div className="auth-night" aria-hidden="true"></div>
   <div className="auth-art-copy"><span className="auth-brand"><img src="/cane.svg" alt=""/>Sahara AI</span><h1>{t('टाढा भए पनि, साथ सधैँ।','Far apart, always close.')}</h1><p>{t('आफ्ना प्रियजनसँग जोडिरहनुहोस्।','A little closer to the people you love.')}</p></div>
  </aside>
  <main className="auth-panel">
   <header className="auth-navigation"><button type="button" onClick={()=>go('home')}><ArrowLeft size={18}/>{t('गृहपृष्ठ','Home')}</button><Lang/></header>
   <div className="auth-content">
    <div className="auth-mobile-brand"><img src="/cane.svg" alt=""/>Sahara AI</div>
    <h2>{t('फेरि स्वागत छ','Welcome back')}</h2>
    <p className="auth-muted">{t('आफ्नो परिवारसँग जोडिनुहोस्।','Stay connected with your family.')}</p>
    <form className="auth-form" onSubmit={async e=>{e.preventDefault();const b=value(e);if(await act('login',b))go('overview');}}>
     <label>{t('इमेल','Email')}<input name="email" type="email" required autoComplete="email" placeholder="name@example.com"/></label>
     <div className="auth-password"><label htmlFor="authPassword">{t('पासवर्ड','Password')}</label><div><input id="authPassword" name="password" type={visible?'text':'password'} maxLength={160} required autoComplete="current-password" placeholder="••••••••"/><button type="button" aria-label={visible?t('पासवर्ड लुकाउनुहोस्','Hide password'):t('पासवर्ड देखाउनुहोस्','Show password')} aria-pressed={visible} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></div>
     <button className="auth-submit" disabled={busy}>{t('लग इन','Log in')}<ArrowRight size={18}/></button>
    </form>
    <p className="auth-muted">{t('पहिले बनाएको परीक्षण खाता प्रयोग गर्नुहोस्। नयाँ खाता व्यवस्थापकले बनाउँछन्।','Use your existing Supabase test account. New accounts are provisioned by the project administrator.')}</p>
    <p className="auth-muted auth-note">{t('परीक्षणका लागि · काल्पनिक विवरण मात्र।','Connected patient login · fictional data only.')}</p>
   </div>
   <footer className="auth-access"><button aria-pressed={large} onClick={()=>pref('sahara-z',large?'1':'1.36',setLarge)}>A+</button><button aria-pressed={contrast} onClick={()=>pref('sahara-hc',contrast?'0':'1',setContrast)}>{t('उच्च कन्ट्रास्ट','High contrast')}</button><button aria-pressed={vision} onClick={()=>pref('sahara-color-friendly',vision?'0':'1',setVision)}>{t('रङ दृष्टि मोड','Color-blind mode')}</button></footer>
  </main>
 </div>;
}
