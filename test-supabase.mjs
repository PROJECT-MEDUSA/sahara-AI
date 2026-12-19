import { createClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(url, key)

const { data, error } = await supabase.auth.getUser('invalid-test-token')

if (error && [400, 401, 403].includes(error.status)) {
  console.log('Supabase server responded. Checking API key...')
  const response = await fetch(`${url}/auth/v1/settings`, {
    headers: { apikey: key }
  })

  if (response.ok) {
    console.log('SUCCESS: Supabase connected!')
  } else {
    console.error('FAILED: HTTP', response.status)
    process.exitCode = 1
  }
} else {
  console.error('Connection test failed:', error?.message)
  process.exitCode = 1
}
