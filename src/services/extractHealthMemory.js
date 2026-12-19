import { supabase } from './supabase'

export async function analyzeHealthCall(transcript) {

  if (!transcript?.trim()) {
    return {
      observations: [],
      family_report: null
    }
  }

  const { data, error } =
    await supabase.functions.invoke(
      'extract-health-memory',
      {
        body: {
          transcript: transcript.trim()
        }
      }
    )

  if (error) throw error

  if (!data?.success) {
    throw new Error(
      data?.error || 'Health analysis failed'
    )
  }

  return {
    observations: data.observations || [],
    family_report: data.family_report || null
  }
}

export async function extractHealthMemory(transcript) {
  const result = await analyzeHealthCall(transcript)
  return result.observations
}
