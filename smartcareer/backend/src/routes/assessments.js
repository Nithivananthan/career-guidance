const express = require('express')
const router  = express.Router()
const mongoose = require('mongoose')
const { getModel, extractJSON } = require('../config/gemini')
const { protect } = require('../middleware/auth')
const User = mongoose.model('User')

// Optional auth — works for guests too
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

// POST /api/assessments/submit
// Gemini AI reads the 10 answers → returns 6 career recommendations + personal analysis
router.post('/submit', optionalAuth, async (req, res) => {
  try {
    const { answers } = req.body
    if (!answers) return res.status(400).json({ success: false, message: 'Answers required' })

    const model = getModel()

    // ── Step 1: AI Career Recommendations ─────────────────
    const recPrompt = `
You are an expert Indian career counselor. A student has completed a career assessment.

Student Profile:
- Education Level: ${answers.education || 'Not specified'}
- Stream / Field: ${answers.stream || 'Not specified'}
- Favourite Activities: ${answers.activities || 'Not specified'}
- Work Style Preference: ${answers.workStyle || 'Not specified'}
- Problems they enjoy: ${answers.problemType || 'Not specified'}
- Skills they want to build: ${answers.skills || 'Not specified'}
- What matters most in career: ${answers.values || 'Not specified'}
- Tech Comfort Level: ${answers.techLevel || 'Not specified'}
- Location Preference: ${answers.location || 'Not specified'}
- Career Timeline: ${answers.timeline || 'Not specified'}

Based on this profile, suggest exactly 6 career paths that are the BEST fit for this student.
Be very specific to their stream, interests and values. Do NOT give generic suggestions.

Return ONLY a JSON array, nothing else:
[
  {
    "title": "Career Title",
    "category": "Technology / Design / Healthcare / Finance / Law / Education / Engineering / Business",
    "matchScore": 94,
    "matchReason": "Exactly why this fits THIS student based on their answers (2 sentences)",
    "description": "What this career involves day-to-day (2 sentences)",
    "requiredSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
    "averageSalary": "₹8-20 LPA",
    "growthOutlook": "Very High",
    "topCompanies": ["Company1", "Company2", "Company3"],
    "topCertifications": ["Cert1", "Cert2"],
    "jobRoles": ["Role1", "Role2", "Role3"]
  }
]`

    const recResult   = await model.generateContent(recPrompt)
    const recommendations = extractJSON(recResult.response.text())

    // ── Step 2: AI Personal Analysis ──────────────────────
    const analysisPrompt = `
You are a warm and expert career counselor for Indian students.
A student just completed a career assessment. Their top 3 career matches are: ${recommendations.slice(0,3).map(c => c.title).join(', ')}.

Student Profile:
Education: ${answers.education}, Stream: ${answers.stream}, Activities: ${answers.activities},
Work Style: ${answers.workStyle}, Values: ${answers.values}, Tech Comfort: ${answers.techLevel},
Skills wanted: ${answers.skills}, Timeline: ${answers.timeline}

Write a personalised, warm and encouraging analysis for THIS specific student.
Return ONLY a JSON object, nothing else:
{
  "summary": "2-3 warm sentences addressing this student directly about their unique profile",
  "strengths": ["specific strength from their answers", "strength 2", "strength 3"],
  "topCareerReason": "Exactly why ${recommendations[0]?.title || 'the top career'} perfectly fits this student based on what they said (2 sentences)",
  "skillGaps": ["important skill this student needs", "gap 2", "gap 3"],
  "immediateActions": ["concrete thing they can do THIS WEEK for free", "action for next month", "3-month action"],
  "longTermAdvice": "1-2 sentences of honest personalised long-term advice"
}`

    const analysisResult = await model.generateContent(analysisPrompt)
    const aiAnalysis     = extractJSON(analysisResult.response.text())

    // ── Save to user if logged in ──────────────────────────
    if (req.user) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: {
          assessmentResults: {
            completedAt: new Date(),
            answers,
            aiAnalysis: JSON.stringify(aiAnalysis),
          },
        },
        $set: {
          ...(answers.education && { 'profile.education': answers.education }),
          ...(answers.stream    && { 'profile.stream':    answers.stream }),
        },
      }).catch(e => console.error('Save user (non-critical):', e.message))
    }

    res.json({ success: true, recommendations, aiAnalysis, aiPowered: true })
  } catch (err) {
    console.error('❌ Assessment error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

// GET /api/assessments/history
router.get('/history', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    res.json({ success: true, history: user?.assessmentResults || [] })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
})

module.exports = router
