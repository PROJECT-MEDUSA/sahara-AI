import { supabase } from './supabase'

export async function saveFamilyReport(
  report,
  confirmed,
  share,
  requestId
) {
  if (!confirmed || !requestId || !report) {
    throw new Error('Patient confirmation required')
  }

  const { data, error } = await supabase.rpc(
    'save_family_health_report',
    {
      p_report: report,
      p_confirmed: confirmed,
      p_share: share,
      p_request_id: requestId
    }
  )

  if (error) throw error

  return data
}

export async function getFamilyReports() {
  const { data, error } = await supabase.rpc(
    'get_family_health_reports'
  )

  if (error) throw error

  return data || []
}

export async function getAutoReportPermission() {
  const { data, error } = await supabase.rpc(
    'get_auto_report_permission'
  )

  if (error) throw error

  return data === true
}

export async function saveAutoHealthReport(report, requestId) {
  if (!report || !requestId) {
    throw new Error('Report information missing')
  }

  const { data, error } = await supabase.rpc(
    'save_auto_health_report',
    {
      p_report: report,
      p_request_id: requestId
    }
  )

  if (error) throw error

  return data
}
