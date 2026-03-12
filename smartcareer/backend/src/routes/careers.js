const express = require('express')
const router  = express.Router()
const mongoose = require('mongoose')
const { getModel, extractJSON } = require('../config/gemini')
const { protect } = require('../middleware/auth')
const User = mongoose.model('User')

const optionalAuth = async (req, _res, next) => {
  try {
    const jwt  = require('jsonwebtoken')
    const auth = req.headers.authorization
    if (auth?.startsWith('Bearer ')) {
      const { id } = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET)
      req.user = await User.findById(id).select('-password')
    }
  } catch {}
  next()
}

// GET /api/careers  — AI generates career list based on optional filters
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query
    const model = getModel()

    const prompt = `
You are an expert Indian career counselor. Generate a list of 12 popular career paths in India for 2025.
${category && category !== 'All' ? `Focus on the category: ${category}` : ''}
${search ? `Related to: ${search}` : ''}

For each career provide detailed, accurate and up-to-date information.
Return ONLY a JSON array, nothing else:
[
  {
    "title": "Career Title",
    "emoji": "relevant emoji",
    "category": "Technology / Design / Healthcare / Finance / Law / Education / Engineering / Business",
    "description": "What this career involves day-to-day (2-3 sentences)",
    "requiredSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
    "averageSalary": "₹X-Y LPA",
    "growthOutlook": "Very High / High / Medium / Low",
    "workEnvironment": "Remote / Office / Hybrid / Field",
    "topCompanies": ["Company1", "Company2", "Company3", "Company4"],
    "certifications": ["Cert1", "Cert2", "Cert3"],
    "jobRoles": ["Role1", "Role2", "Role3", "Role4"],
    "interestTags": ["tag1", "tag2", "tag3"]
  }
]`

    const result  = await model.generateContent(prompt)
    const careers = extractJSON(result.response.text())
    res.json({ success: true, careers, total: careers.length, aiPowered: true })
  } catch (err) {
    console.error('❌ getCareers error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

// GET /api/careers/:title  — AI generates full detail + skill gap for one career
router.get('/:title', optionalAuth, async (req, res) => {
  try {
    const careerTitle = decodeURIComponent(req.params.title)
    const model = getModel()

    // Build user skills context if logged in
    let userSkills = []
    if (req.user) {
      const user = await User.findById(req.user.id)
      userSkills = user?.profile?.skills || []
    }

    const detailPrompt = `
You are an expert Indian career counselor. Provide complete, detailed information about this career for a student in India.

Career: ${careerTitle}

Return ONLY a JSON object, nothing else:
{
  "title": "${careerTitle}",
  "emoji": "relevant emoji",
  "category": "category name",
  "description": "Detailed 3-4 sentence description of the role",
  "requiredSkills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6"],
  "averageSalary": { "min": 600000, "max": 2500000, "display": "₹6-25 LPA" },
  "growthOutlook": "Very High",
  "workEnvironment": "Remote / Hybrid",
  "jobRoles": ["Role1", "Role2", "Role3", "Role4", "Role5"],
  "topCompanies": ["Company1", "Company2", "Company3", "Company4", "Company5"],
  "certifications": ["Cert1", "Cert2", "Cert3"],
  "streamRequirements": ["Stream1", "Stream2"],
  "resources": [
    {"title": "Resource name", "url": "https://real-url.com", "platform": "Platform", "isFree": true}
  ]
}`

    const detailResult = await model.generateContent(detailPrompt)
    const career       = extractJSON(detailResult.response.text())

    // ── AI Skill Gap Analysis if user is logged in ─────────
    let skillGap = null
    if (req.user) {
      const gapPrompt = `
You are an expert career advisor. Analyze the skill gap for this student.

Target Career: ${careerTitle}
Required Skills for this career: ${career.requiredSkills?.join(', ')}
Student's Current Skills: ${userSkills.length > 0 ? userSkills.join(', ') : 'None — complete beginner'}

Return ONLY a JSON object, nothing else:
{
  "hasSkills": ["skills student already has relevant to this career"],
  "missingSkills": ["most critical missing skill #1", "missing skill #2", "missing skill #3", "missing skill #4"],
  "readinessScore": 35,
  "timeToReady": "4-6 months",
  "topCourseToStart": "Best course to start this week (name + URL)",
  "encouragement": "One warm motivating sentence for this student"
}`

      const gapResult = await model.generateContent(gapPrompt)
      skillGap        = extractJSON(gapResult.response.text())
    }

    res.json({ success: true, career, skillGap, aiPowered: true })
  } catch (err) {
    console.error('❌ getCareer error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

// POST /api/careers/recommend  — AI recommends careers from user answers
router.post('/recommend', protect, async (req, res) => {
  try {
    const answers = req.body
    const model   = getModel()

    const prompt = `
You are an expert Indian career counselor. Based on this student profile, recommend 6 best career paths.

Student:
- Education: ${answers.education || 'Not specified'}
- Stream: ${answers.stream || 'Not specified'}
- Activities they enjoy: ${answers.activities || 'Not specified'}
- Work style: ${answers.workStyle || 'Not specified'}
- Problem types: ${answers.problemType || 'Not specified'}
- Skills wanted: ${answers.skills || 'Not specified'}
- Values: ${answers.values || 'Not specified'}
- Tech comfort: ${answers.techLevel || 'Not specified'}
- Location: ${answers.location || 'Not specified'}
- Timeline: ${answers.timeline || 'Not specified'}

Return ONLY a JSON array, nothing else:
[
  {
    "title": "Career Title",
    "category": "category",
    "matchScore": 94,
    "matchReason": "Why this fits THIS student specifically (2 sentences)",
    "description": "What this career involves (2 sentences)",
    "requiredSkills": ["skill1", "skill2", "skill3", "skill4"],
    "averageSalary": "₹8-20 LPA",
    "growthOutlook": "Very High",
    "topCompanies": ["Co1", "Co2", "Co3"]
  }
]`

    const result = await model.generateContent(prompt)
    const recommendations = extractJSON(result.response.text())
    res.json({ success: true, recommendations, aiPowered: true })
  } catch (err) {
    console.error('❌ recommend error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router
