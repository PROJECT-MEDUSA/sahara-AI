import { GoogleGenAI } from '@google/genai'

const apiKey = process.env.GEMINI_API_KEY

if (!apiKey) {
  console.error('Missing Gemini API key')
  process.exit(1)
}

const ai = new GoogleGenAI({ apiKey })

try {
  const models = await ai.models.list()

  console.log('SUCCESS: Gemini API connected!')
  console.log('Available models:')

  for await (const model of models) {
    console.log(model.name)
  }
} catch (error) {
  console.error('FAILED:', error.message)
  process.exitCode = 1
}
