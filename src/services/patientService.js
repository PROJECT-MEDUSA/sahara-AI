import { supabase } from './supabase.js'
export function requireData(result) {
  if (result.error) throw result.error
  return result.data
}
export async function loadDemoPatient() {
  // Same fictional-patient check as the original patient-memory test.
  // This requires the old project's RLS to allow exactly one patient.
  const patient = requireData(await supabase.from('patients')
    .select('id,full_name,medical_history').single())
  if (patient?.medical_history !== 'Fictional demonstration patient') {
    throw new Error('This demo is limited to the original fictional patient.')
  }
  return patient
}
export async function dueCall(patientId, now = Date.now()) {
  const recent = new Date(now - 14 * 60_000).toISOString()
  const rows = requireData(await supabase.from('call_sessions')
    .select('id,purpose,scheduled_at,status,job_id')
    .eq('patient_id', patientId)
    .eq('purpose','demo_checkin')
    .in('status',['scheduled','ringing'])
    .gte('scheduled_at',recent).lte('scheduled_at',new Date(now).toISOString())
    .order('scheduled_at',{ascending:true}).limit(1))
  return rows?.[0] || null
}
export async function respondToCall(id, answer) {
  const result = requireData(await supabase.rpc('respond_to_call',{
    p_call_id:id,p_answer:answer
  }))
  if (!result) throw new Error('Call expired or already answered.')
  return result
}
export async function recentCalls(patientId) {
  return requireData(await supabase.from('call_sessions')
    .select('id,purpose,scheduled_at,status,job_id')
    .eq('patient_id',patientId).eq('purpose','demo_checkin')
    .order('scheduled_at',{ascending:false}).limit(30)) || []
}
export async function savedMemory(patientId) {
  return requireData(await supabase.from('patient_memory')
    .select('content,resolved').eq('patient_id',patientId)
    .eq('resolved',false).limit(10)) || []
}
