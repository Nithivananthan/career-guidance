// users.js
const express = require('express'); const r = express.Router()
const { protect } = require('../middleware/auth')
const User = require('../models/User')
r.get('/saved-careers', protect, async (req, res) => {
  const u = await User.findById(req.user.id).populate('savedCareers')
  res.json({ success: true, savedCareers: u.savedCareers || [] })
})
r.get('/saved-jobs', protect, async (req, res) => {
  const u = await User.findById(req.user.id).populate('savedJobs')
  res.json({ success: true, savedJobs: u.savedJobs || [] })
})
module.exports = r
