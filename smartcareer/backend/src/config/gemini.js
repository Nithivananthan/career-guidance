const { GoogleGenerativeAI } = require('@google/generative-ai')

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

const getModel = () => genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

const extractJSON = (text) => {
  try {
    const match = text.match(/\[[\s\S]*\]|\{[\s\S]*\}/)
    if (!match) throw new Error('No JSON found in response')
    return JSON.parse(match[0].trim())
  } catch (e) {
    throw new Error('AI Format Error: ' + e.message)
  }
}

module.exports = { getModel, extractJSON }
