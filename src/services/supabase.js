import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
// Without config the public homepage and guided sample remain available.
export const supabase = url && key ? createClient(url, key) : null

// SAHARA_ERROR_DEBUG
if (supabase) {
  const originalInvoke =
    supabase.functions.invoke.bind(supabase.functions)

  supabase.functions.invoke = async function(name, options) {
    const result = await originalInvoke(name, options)

    if (result.error) {
      let detail = result.error.message
      const response = result.error.context

      if (response instanceof Response) {
        try {
          const body = await response.clone().json()

          detail = `${name}: HTTP ${response.status} - ${
            body.error || body.message || detail
          }`
        } catch {
          detail = `${name}: HTTP ${response.status} - ${detail}`
        }
      }

      console.error("Sahara AI backend:", detail)

      return {
        ...result,
        error: new Error(detail)
      }
    }

    return result
  }
}

