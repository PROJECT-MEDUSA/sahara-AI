import { supabase } from './supabase'

export async function scanMedicine(file) {

  if (!file) {
    throw new Error('Please select a photo')
  }

  const allowed = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ]

  if (!allowed.includes(file.type)) {
    throw new Error('Use a JPG, PNG or WEBP image')
  }

  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Photo must be smaller than 4 MB')
  }

  const image = await new Promise((resolve, reject) => {

    const reader = new FileReader()

    reader.onload = () => {
      resolve(String(reader.result).split(',')[1])
    }

    reader.onerror = () => {
      reject(new Error('Unable to read photo'))
    }

    reader.readAsDataURL(file)

  })

  const { data, error } =
    await supabase.functions.invoke(
      'scan-medicine',
      {
        body: {
          image,
          mimeType: file.type
        }
      }
    )

  if (error) throw error

  if (!data?.success) {
    throw new Error(
      data?.error || 'Medicine scan failed'
    )
  }

  return data
}
