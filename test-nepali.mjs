import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

try {
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: `
      You are Sahara AI, a Nepali healthcare companion.

      Patient: Ram Bahadur
      Age: 68
      All patient information is fictional.
      Morning medicine reminder is due.
      Yesterday the patient reported knee discomfort.

      Speak in simple, respectful Nepali.
      Ask one question at a time.
      Remind the patient about his medicine.
      Do not diagnose or prescribe medicines.
      Begin the conversation.
    `
  })

  console.log('SUCCESS: Sahara AI is responding!')
  console.log(response.text)

} catch (error) {
  console.error('FAILED:', error.message)
  process.exitCode = 1
}

