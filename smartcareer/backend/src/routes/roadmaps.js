const express  = require('express')
const router   = express.Router()
const mongoose = require('mongoose')
const { getModel, extractJSON } = require('../config/gemini')
const { protect } = require('../middleware/auth')
const User = mongoose.model('User')

// POST /api/roadmaps/generate  — AI generates full roadmap, saves to user
router.post('/generate', protect, async (req, res) => {
  try {
    const { careerTitle, currentSkills } = req.body
    if (!careerTitle) return res.status(400).json({ success: false, message: 'careerTitle required' })

    const user  = await User.findById(req.user.id)
    const model = getModel()

    const prompt = `
You are an expert career mentor for Indian students. Create a personalised 6-month learning roadmap.

Target Career: ${careerTitle}

Student Profile:
- Education: ${user?.profile?.education || 'Undergraduate'}
- Current Skills: ${currentSkills || (user?.profile?.skills || []).join(', ') || 'Beginner — starting fresh'}
- Stream: ${user?.profile?.stream || 'Not specified'}
- Location: India

Create EXACTLY 6 monthly milestones. Go from beginner → job-ready.
Each milestone must be specific to ${careerTitle} — NOT generic.
Use REAL resource URLs from Coursera, YouTube, freeCodeCamp, NPTEL, GeeksforGeeks, Udemy, Internshala.

Return ONLY a JSON object, nothing else:
{
  "title": "${careerTitle} — AI Personalised Roadmap",
  "targetCareer": "${careerTitle}",
  "totalDuration": "6 months",
  "missingSkills": ["key skill student needs", "skill 2", "skill 3"],
  "milestones": [
    {
      "month": 1,
      "title": "Specific milestone title",
      "goal": "What the student will achieve this month",
      "description": "Detailed 2-3 sentence description of what to do and why",
      "type": "course",
      "isCompleted": false,
      "resources": [
        {"title": "Real resource name", "url": "https://real-url.com", "platform": "Platform", "isFree": true}
      ]
    }
  ]
}`

    const result     = await model.generateContent(prompt)
    const roadmapData = extractJSON(result.response.text())

    // Save roadmap to user
    await User.findByIdAndUpdate(req.user.id, {
      'profile.roadmap': {
        targetCareer: roadmapData.targetCareer,
        missingSkills: roadmapData.missingSkills,
        milestones: roadmapData.milestones,
        generatedAt: new Date(),
        aiGenerated: true,
      }
    })

    res.json({ success: true, roadmap: roadmapData, aiPowered: true })
  } catch (err) {
    console.error('❌ generateRoadmap error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

// GET /api/roadmaps/my  — fetch user's saved roadmap
router.get('/my', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user?.profile?.roadmap?.milestones?.length)
      return res.status(404).json({ success: false, message: 'No roadmap yet. Generate one first.' })
    res.json({ success: true, roadmap: user.profile.roadmap })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
})

// PATCH /api/roadmaps/milestone/:month  — mark month complete/incomplete
router.patch('/milestone/:month', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user?.profile?.roadmap?.milestones)
      return res.status(404).json({ success: false, message: 'No roadmap found' })

    const idx = user.profile.roadmap.milestones.findIndex(m => m.month === Number(req.params.month))
    if (idx === -1) return res.status(404).json({ success: false, message: 'Milestone not found' })

    user.profile.roadmap.milestones[idx].isCompleted = req.body.isCompleted
    user.profile.roadmap.milestones[idx].completedAt = req.body.isCompleted ? new Date() : undefined
    user.markModified('profile.roadmap')
    await user.save()

    res.json({ success: true, roadmap: user.profile.roadmap })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
})

module.exports = router
