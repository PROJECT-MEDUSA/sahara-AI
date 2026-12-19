import { supabase } from './supabase'

export async function extractHealthMemory(transcript) {

  if (!transcript?.trim()) {
    return []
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
      data?.error || 'Extraction failed'
    )
  }

  return data.observations || []
}
