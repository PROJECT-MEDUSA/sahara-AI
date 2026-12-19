import { supabase } from './supabase'
import { createUUID } from './uuid'

export async function getMedicines(patientId) {

  if (!patientId) throw new Error('Patient required')

  const { data, error } = await supabase
    .from('medicines')
    .select('*, medicine_schedules(*)')
    .eq('patient_id', patientId)
    .eq('active', true)
    .order('created_at', { ascending: false })

  if (error) throw error

  return data || []
}

export async function uploadMedicinePhoto(patientId, file) {

  const extensions = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
  }

  if (!extensions[file.type]) {
    throw new Error('Use JPG, PNG or WEBP')
  }

  if (file.size > 4194304) {
    throw new Error('Maximum photo size is 4 MB')
  }

  const path =
    `${patientId}/${createUUID()}.${extensions[file.type]}`

  const { error } = await supabase.storage
    .from('medicine-photos')
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    })

  if (error) throw error

  return path
}

export async function getMedicinePhoto(path) {

  if (!path) return null

  if (path.startsWith('/medicines/')) return path

  const { data, error } = await supabase.storage
    .from('medicine-photos')
    .createSignedUrl(path, 300)

  if (error) throw error

  return data.signedUrl
}

export async function saveMedicine(
  patientId, medicine, medicineId = null
) {

  let imagePath = null

  if (medicine.photo) {
    imagePath = await uploadMedicinePhoto(
      patientId, medicine.photo
    )
  }

  const { data, error } = await supabase.rpc(
    'save_shared_medicine',
    {
      p_patient_id: patientId,
      p_medicine_id: medicineId,
      p_name: medicine.name.trim(),
      p_strength: medicine.strength.trim(),
      p_dose: medicine.dose.trim(),
      p_instructions: medicine.instructions || '',
      p_time: medicine.time,
      p_image_path: imagePath
    }
  )

  if (error) throw error

  return data
}

// Preserve the existing patient-only API.
export async function addMedicine(medicine) {

  const { data, error } = await supabase.rpc(
    'add_patient_medicine',
    {
      p_name: medicine.name.trim(),
      p_strength: medicine.strength.trim(),
      p_dose: medicine.dose.trim(),
      p_instructions: medicine.instructions || '',
      p_time: medicine.time
    }
  )

  if (error) throw error

  return data
}
