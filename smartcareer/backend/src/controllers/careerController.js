const Career = require('../models/Career')
const User   = require('../models/User')
const gemini = require('../config/gemini')

exports.getCareers = async (req, res) => {
  try {
    const { category, search, page=1, limit=12 } = req.query
    const q = { isActive:true }
    if (category && category !== 'All') q.category = category
    if (search) q.$or = [{ title:{$regex:search,$options:'i'} }, { description:{$regex:search,$options:'i'} }]
    const [careers, total] = await Promise.all([
      Career.find(q).skip((page-1)*limit).limit(+limit),
      Career.countDocuments(q),
    ])
    res.json({ success:true, careers, total, pages:Math.ceil(total/limit) })
  } catch (err) { res.status(500).json({ success:false, message:err.message }) }
}

exports.getCareer = async (req, res) => {
  try {
    const career = await Career.findById(req.params.id)
    if (!career) return res.status(404).json({ success:false, message:'Not found' })

    // ── GEMINI AI skill gap if user is logged in ──────────────
    let skillGap = null
    if (req.user) {
      const user = await User.findById(req.user.id)
      const userSkills = user?.profile?.skills || []
      console.log('🤖 GEMINI: Analyzing skill gap for', career.title, '— user skills:', userSkills)
      skillGap = await gemini.analyzeSkillGap(career, userSkills)
    }

    res.json({ success:true, career, skillGap })
  } catch (err) { res.status(500).json({ success:false, message:err.message }) }
}

exports.recommendCareers = async (req, res) => {
  try {
    const all = await Career.find({ isActive:true })
    if (!all.length) return res.status(404).json({ success:false, message:'No careers in DB — run seed.js' })

    // ── GEMINI AI ranks all careers ──────────────────────────
    console.log('🤖 GEMINI: Ranking', all.length, 'careers...')
    const aiRanking = await gemini.recommendCareersAI(req.body, all)

    const recommendations = aiRanking
      .filter(r => typeof r.index === 'number' && r.index >= 0 && r.index < all.length)
      .slice(0, 6)
      .map(r => ({
        ...all[r.index].toObject(),
        matchScore:  Math.min(98, Math.max(50, Number(r.matchScore) || 70)),
        matchReason: r.matchReason || '',
        aiPowered:   true,
      }))

    res.json({ success:true, recommendations, aiPowered:true })
  } catch (err) {
    console.error('❌ recommendCareers error:', err.message)
    res.status(500).json({ success:false, message:err.message })
  }
}

exports.saveCareer = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    const idx  = user.savedCareers.map(String).indexOf(req.params.id)
    if (idx > -1) { user.savedCareers.splice(idx,1); await user.save(); return res.json({ success:true, saved:false }) }
    user.savedCareers.push(req.params.id); await user.save()
    res.json({ success:true, saved:true })
  } catch (err) { res.status(500).json({ success:false, message:err.message }) }
}
