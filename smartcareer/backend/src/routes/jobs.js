const express  = require('express')
const router   = express.Router()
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

// GET /api/jobs  — AI generates job listings + personalised recommendations
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { search, jobType } = req.query
    const model = getModel()

    // Build user context for personalised recs
    let userContext = ''
    if (req.user) {
      const user = await User.findById(req.user.id)
      if (user?.profile) {
        userContext = `
Student Profile (for personalised matching):
- Education: ${user.profile.education || 'Not specified'}
- Stream: ${user.profile.stream || 'Not specified'}
- Skills: ${(user.profile.skills || []).join(', ') || 'Not specified'}
- Interests: ${(user.profile.interests || []).join(', ') || 'Not specified'}`
      }
    }

    const prompt = `
You are a job board AI for Indian students. Generate 12 realistic, current Indian job listings for 2025.
${search ? `Related to: ${search}` : 'Mix of technology, design, finance, healthcare and other fields'}
${jobType && jobType !== 'All' ? `Job type: ${jobType}` : 'Mix of full-time, internship and remote roles'}
${userContext}

Include:
- 3 top companies (Google, Flipkart, Razorpay, Zomato, Paytm, Infosys etc.)
- 3 mid-size startups
- 3 internships (Internshala-style)
- 2 remote roles
- 1 OBVIOUSLY FAKE job (unrealistic salary, asks for fee, suspicious URL) — for fake detection demo

${userContext ? `Mark top 3 jobs as "aiRecommended: true" that best fit the student profile above.` : ''}

Return ONLY a JSON object, nothing else:
{
  "jobs": [
    {
      "id": "job_1",
      "title": "Job Title",
      "company": "Company Name",
      "location": "City / Remote",
      "jobType": "full-time / part-time / internship / remote / contract",
      "salary": "₹X LPA or ₹X/month",
      "category": "Technology / Design / Finance / Healthcare / Other",
      "description": "2-3 sentence job description",
      "requirements": ["requirement 1", "requirement 2", "requirement 3"],
      "skills": ["skill1", "skill2", "skill3"],
      "applyUrl": "https://company.com/careers",
      "postedDate": "2 days ago",
      "isFake": false,
      "aiRecommended": false,
      "matchScore": null,
      "matchReason": null
    }
  ]
}`

    const result = await model.generateContent(prompt)
    const data   = extractJSON(result.response.text())
    res.json({ success: true, jobs: data.jobs || data, aiPowered: true })
  } catch (err) {
    console.error('❌ getJobs error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

// POST /api/jobs/analyze  — AI analyzes any job for fake/real
router.post('/analyze', protect, async (req, res) => {
  try {
    const { title, company, location, salary, jobType, description, requirements, applyUrl } = req.body
    if (!title || !company) return res.status(400).json({ success: false, message: 'Title and company required' })

    const model = getModel()

    const prompt = `
You are an expert at detecting fake and fraudulent job postings in India. Analyze this job carefully.

Job Details:
- Title: ${title}
- Company: ${company}
- Location: ${location || 'Not specified'}
- Salary Offered: ${salary || 'Not specified'}
- Job Type: ${jobType || 'Not specified'}
- Description: ${description || 'Not provided'}
- Requirements: ${Array.isArray(requirements) ? requirements.join(', ') : (requirements || 'None listed')}
- Apply URL: ${applyUrl || 'Not provided'}

Red flags: unrealistic salary (₹50k/day for unskilled work), registration fee required, no qualifications needed, suspicious/missing URL, vague description, too-good-to-be-true promises, no company details.
Green flags: specific requirements, official domain URL, reasonable salary, detailed description, known company name.

Return ONLY a JSON object, nothing else:
{
  "score": 78,
  "verdict": "real",
  "reasons": ["clear reason 1", "reason 2", "reason 3"],
  "redFlags": ["red flag found, or empty array if none"],
  "greenFlags": ["positive signal found, or empty array if none"],
  "advice": "One specific actionable sentence of advice for the job seeker about this posting"
}
verdict must be exactly one of: real, fake, suspicious`

    const result   = await model.generateContent(prompt)
    const analysis = extractJSON(result.response.text())
    res.json({ success: true, analysis, aiPowered: true })
  } catch (err) {
    console.error('❌ analyzeJob error:', err.message)
    res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router
