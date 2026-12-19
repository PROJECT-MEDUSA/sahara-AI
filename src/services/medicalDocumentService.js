import { supabase } from './supabase'
import { createUUID } from './uuid'

const BUCKET = 'medical-documents'

const extensions = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf'
}

export async function uploadMedicalDocument(
  patientId, title, documentType, file
) {

  if (!patientId || !title?.trim() || !file) {
    throw new Error('Please complete all fields')
  }

  if (!extensions[file.type]) {
    throw new Error('Use JPG, PNG, WEBP or PDF')
  }

  if (file.size > 4 * 1024 * 1024) {
    throw new Error('Maximum file size is 4 MB')
  }

  const { data: allowed, error: permissionError } =
    await supabase.rpc('can_edit_patient_medical', {
      p_patient_id: patientId
    })

  if (permissionError) throw permissionError
  if (!allowed) throw new Error('Medical access denied')

  const path =
    `${patientId}/${createUUID()}.${extensions[file.type]}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    })

  if (uploadError) throw uploadError

  const { data, error } = await supabase.rpc(
    'add_medical_document',
    {
      p_patient_id: patientId,
      p_title: title.trim(),
      p_document_type: documentType,
      p_storage_path: path
    }
  )

  if (error) {

    const { error: cleanupError } =
      await supabase.storage.from(BUCKET).remove([path])

    if (cleanupError) {
      throw new Error(
        'Registration failed. Uploaded file needs administrator cleanup.'
      )
    }

    throw error
  }

  return data
}

export async function getMedicalDocuments(patientId) {

  const { data, error } = await supabase
    .from('medical_documents')
    .select('*')
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })

  if (error) throw error

  return data || []
}

export async function openMedicalDocument(path) {

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, 60)

  if (error) throw error

  return data.signedUrl
}

export async function analyzeMedicalDocument(documentId) {

  const { data, error } =
    await supabase.functions.invoke(
      'analyze-medical-document',
      {
        body: { documentId }
      }
    )

  if (error) throw error

  if (!data?.success) {
    throw new Error(
      data?.error || 'Medical analysis failed'
    )
  }

  return data.report
}

