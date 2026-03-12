const express  = require('express')
const router   = express.Router()
const { getModel } = require('../config/gemini')
const { protect }  = require('../middleware/auth')

// POST /api/chatbot/message
router.post('/message', protect, async (req, res) => {
  try {
    const { message, history = [] } = req.body
    if (!message) return res.status(400).json({ success: false, message: 'Message required' })

    const model = getModel()
    const chat  = model.startChat({
      history: history.map(h => ({
        role:  h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }],
      })),
      generationConfig: { maxOutputTokens: 800, temperature: 0.75 },
    })

    const prompt = `You are CareerBot — an expert AI career counselor for students in India (2025).

Your expertise:
- Career paths after 10th, 12th, Diploma, UG, PG
- Skills and certifications needed for every career
- Salary ranges in INR and job market trends India 2025
- Competitive exams: JEE, NEET, CAT, GATE, UPSC, CLAT, NDA, CUET
- Top colleges and entrance requirements
- Resume writing and interview preparation
- Best online courses and learning resources
- Study abroad options and foreign universities
- Internship and job search strategies India

Be friendly, specific and actionable. Use bullet points for lists.
Only discuss career and education — politely redirect if off-topic.

Student: ${message}`

    const result = await chat.sendMessage(prompt)
    res.json({ success: true, reply: result.response.text(), aiPowered: true })
  } catch (err) {
    console.error('❌ Chatbot error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router
