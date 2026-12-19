import React,{useRef,useEffect} from 'react';
import landing from './landing.generated.html?raw';
import {useApp} from './ui';
export default function Landing(){
 const frame=useRef(null);
 const {go,start,setLang}=useApp();
 useEffect(()=>{
   const listener=e=>{
     if(e.source!==frame.current?.contentWindow||e.data?.saharaLanding!==true)return;
     if(!['login','register','sample'].includes(e.data.action))return;
     setLang(e.data.lang==='en'?1:0);
     if(e.data.action==='sample')start(true,true);else go(e.data.action);
   };
   window.addEventListener('message',listener);
   return ()=>window.removeEventListener('message',listener);
 },[go,start,setLang]);
 return <iframe ref={frame} title="Sahara AI homepage" className="landing-frame" srcDoc={landing} />;
}
