import { supabase } from './supabase'

export async function saveHealthMemory(
  description,
  reportedChange,
  confirmed,
  requestId
) {
  if (!confirmed) {
    throw new Error('Patient confirmation required')
  }

  if (!description?.trim()) {
    throw new Error('Health observation is empty')
  }

  if (!requestId) {
    throw new Error('Request ID required')
  }

  const { data, error } = await supabase.rpc(
    'save_health_memory',
    {
      p_description: description.trim(),
      p_reported_change: reportedChange,
      p_confirmed: confirmed,
      p_request_id: requestId
    }
  )

  if (error) throw error

  return data
}
