// Fictional UI state. No account, password or health data persists across reloads.
const empty=()=>({me:null,parent:null,calls:[],doses:[],meds:[],links:[],notes:[]});
let state=empty(), next=1;
export function demoAction(op,b={}){
 const id=String(next++), now=Date.now();
 if(op==='logout'||op==='delete')state=empty();
 if(['demo','login','register'].includes(op)){
  const accounts={'demo@sahara.test':'parent','son@sahara.test':'son','daughter@sahara.test':'daughter'};
  const email=b.email?.trim().toLowerCase();
  if(op==='login'&&(!Object.hasOwn(accounts,email)||b.password!=='Sahara123'))throw Error('credentials');
  const kind=op==='login'?accounts[email]:b.role||'parent';
  const family=kind!=='parent';
  const name=kind==='daughter'?'Sita':'Ramesh';
  const parent={id:'parent',role:'parent',name:family?'Kamala':b.name||'Kamala',email:family?'parent@sahara.test':b.email||'demo@sahara.test',code:'123456',info:{daily:'08:00',start:'07:00',end:'20:00'}};
  const child={id:'family',role:'family',name:family?(b.name||name):'Ramesh',email:family?(email||(kind==='daughter'?'daughter@sahara.test':'son@sahara.test')):'family@sahara.test'};
  state={...empty(),me:family?child:parent,parent,links:[{...(family?parent:child),approved:true}],calls:op==='register'?[]:[{id:'sample-call',status:'done',due:now-3600000,answer:{meal:'Reported eating breakfast',mood:'Reports feeling well',sleep:'Reports sleeping well'},transcript:[],duration:90}]};
 }
 const s=state;
 switch(op){
 case 'profile':s.parent.info={...s.parent.info,...b};break;
 case 'rotate':s.me.code=String(100000+Math.floor(Math.random()*900000));break;
 case 'unlink':s.links=[];break;
 case 'link':if(b.code!=='123456')throw Error('badCode');s.links=[{...s.parent,approved:true}];break;
 case 'note':s.notes.unshift({id,author:s.me.id,name:s.me.name,body:b.body,created:now});break;
 case 'med':case 'propose':{
 const old=s.meds.find(m=>m.id===b.id);
 const med={...b,id:b.id||id,active:op==='med',proposed:op==='propose',author:s.me.name,photo:b.image||old?.photo};
 s.meds=[med,...s.meds.filter(m=>m.id!==med.id)];break;}
 case 'archive':s.meds=s.meds.filter(m=>m.id!==b.id);break;
 case 'start':s.calls.unshift({id,status:'active',due:now,started:now,answer:{}});break;
 case 'complete':s.calls=s.calls.map(c=>c.id===b.id?{...c,answer:b.answer||{},status:'done',ended:now,transcript:b.keep?b.transcript:[]}:c);break;
 case 'erase':s.calls=s.calls.filter(c=>c.id!==b.id);break;
 }
 return {...s,serverTime:now};
}
