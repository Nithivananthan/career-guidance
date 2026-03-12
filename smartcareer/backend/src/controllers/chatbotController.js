const gemini = require('../config/gemini')

exports.sendMessage = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body
    if (!message?.trim()) return res.status(400).json({ success: false, message: 'Empty message' })
    const reply = await gemini.chatWithCareerBot(message, conversationHistory)
    res.json({ success: true, reply })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}
