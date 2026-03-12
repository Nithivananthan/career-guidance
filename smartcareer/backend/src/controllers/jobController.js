const Job    = require('../models/Job')
const User   = require('../models/User')
const gemini = require('../config/gemini')

exports.getJobs = async (req, res) => {
  try {
    const { category, search, jobType, page=1, limit=20 } = req.query
    const q = { isActive:true }
    if (category && category !== 'All') q.category = category
    if (jobType   && jobType   !== 'All') q.jobType = jobType
    if (search) q.$or = [{ title:{$regex:search,$options:'i'} },{ company:{$regex:search,$options:'i'} }]

    const [jobs, total] = await Promise.all([
      Job.find(q).sort('-createdAt').skip((page-1)*limit).limit(+limit),
      Job.countDocuments(q),
    ])

    // ── GEMINI AI job recommendations for logged-in users ────
    let aiRecommended = []
    if (req.user && jobs.length > 0) {
      const user = await User.findById(req.user.id)
      if (user?.profile) {
        console.log('🤖 GEMINI: Finding best job matches for user...')
        const ranking = await gemini.recommendJobsAI(user.profile, jobs)
        aiRecommended = ranking
          .slice(0, 3)
          .map(r => ({ job:jobs[r.index], matchScore:r.matchScore, matchReason:r.matchReason }))
          .filter(r => r.job)
      }
    }

    res.json({ success:true, jobs, total, pages:Math.ceil(total/limit), aiRecommended })
  } catch (err) {
    console.error('❌ getJobs error:', err.message)
    res.status(500).json({ success:false, message:err.message })
  }
}

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
    if (!job) return res.status(404).json({ success:false, message:'Not found' })
    res.json({ success:true, job })
  } catch (err) { res.status(500).json({ success:false, message:err.message }) }
}

exports.addJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, addedBy:req.user.id })
    res.status(201).json({ success:true, job })
  } catch (err) { res.status(500).json({ success:false, message:err.message }) }
}

exports.analyzeJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
    if (!job) return res.status(404).json({ success:false, message:'Not found' })

    console.log('🤖 GEMINI: Analyzing job authenticity for:', job.title)
    const analysis = await gemini.analyzeJobAuthenticity({
      title:job.title, company:job.company, location:job.location,
      salary:job.salary, jobType:job.jobType, description:job.description,
      requirements:job.requirements, applyUrl:job.applyUrl,
    })

    job.isFakeAnalysis = {
      score:      analysis.score,
      verdict:    analysis.verdict,
      reasons:    analysis.reasons,
      analyzedAt: new Date(),
      analyzedBy: 'gemini',
    }
    await job.save()
    res.json({ success:true, analysis, job })
  } catch (err) {
    console.error('❌ analyzeJob error:', err.message)
    res.status(500).json({ success:false, message:err.message })
  }
}

exports.analyzeJobText = async (req, res) => {
  try {
    const { title, company } = req.body
    if (!title || !company) return res.status(400).json({ success:false, message:'Title and company required' })

    console.log('🤖 GEMINI: Analyzing pasted job text for:', title)
    const analysis = await gemini.analyzeJobAuthenticity({
      ...req.body,
      requirements: Array.isArray(req.body.requirements)
        ? req.body.requirements
        : (req.body.requirements || '').split('\n').filter(Boolean),
    })
    res.json({ success:true, analysis })
  } catch (err) {
    console.error('❌ analyzeJobText error:', err.message)
    res.status(500).json({ success:false, message:err.message })
  }
}

exports.saveJob = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    const idx  = user.savedJobs.map(String).indexOf(req.params.id)
    if (idx > -1) { user.savedJobs.splice(idx,1); await user.save(); return res.json({ success:true, saved:false }) }
    user.savedJobs.push(req.params.id); await user.save()
    res.json({ success:true, saved:true })
  } catch (err) { res.status(500).json({ success:false, message:err.message }) }
}
