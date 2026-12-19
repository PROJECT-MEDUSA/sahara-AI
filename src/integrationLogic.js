export function formatNepal(value,lang=1) {
  const date = new Date(value)
  if(Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(lang?'en-GB':'ne-NP',{
    timeZone:'Asia/Kathmandu',dateStyle:'medium',timeStyle:'short'
  }).format(date)
}
export function nextScheduled(rows,now=Date.now()){
  return rows.filter(row=>['scheduled','ringing'].includes(row.status)&&Date.parse(row.scheduled_at)>now)
    .sort((a,b)=>Date.parse(a.scheduled_at)-Date.parse(b.scheduled_at))[0]||null
}
export function observationText(content){
  // Never render database content as HTML.
  if(typeof content==='string')return content
  if(content&&typeof content==='object')return Object.values(content).filter(v=>typeof v==='string').join(' · ')||'—'
  return '—'
}
