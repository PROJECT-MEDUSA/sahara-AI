import { supabase } from './supabase'

export async function getFamilyConnections() {
  const { data, error } = await supabase.rpc(
    'get_family_connections'
  )

  if (error) throw error

  return data || []
}

export async function respondToFamilyAccess(id, approve) {
  const { data, error } = await supabase.rpc(
    'respond_to_family_access',
    {
      p_access_id: id,
      p_approve: approve
    }
  )

  if (error) throw error

  return data
}
