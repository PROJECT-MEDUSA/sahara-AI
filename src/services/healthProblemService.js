import { supabase } from './supabase'

export async function getHealthProblems(patientId) {

  const { data, error } = await supabase
    .from('patient_health_problems')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })

  if (error) throw error

  return data || []
}

export async function addHealthProblem(
  patientId,
  title,
  description,
  severity = 'unknown'
) {

  const { data, error } = await supabase.rpc(
    'add_health_problem',
    {
      p_patient_id: patientId,
      p_title: title,
      p_description: description,
      p_severity: severity
    }
  )

  if (error) throw error

  return data
}

export async function setFamilyMedicalPermission(enabled) {

  const { data, error } = await supabase.rpc(
    'set_family_medical_permission',
    {
      p_enabled: enabled
    }
  )

  if (error) throw error

  return data
}
