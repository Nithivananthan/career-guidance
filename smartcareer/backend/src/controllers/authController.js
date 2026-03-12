const jwt  = require('jsonwebtoken')
const User = require('../models/User')

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' })
const safe = (u)  => ({ id: u._id, name: u.name, email: u.email, role: u.role, avatar: u.avatar, profile: u.profile })

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'All fields required' })
    if (await User.findOne({ email })) return res.status(400).json({ success: false, message: 'Email already registered' })
    const user = await User.create({ name, email, password })
    res.status(201).json({ success: true, token: sign(user._id), user: safe(user) })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' })
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' })
    user.lastActive = new Date(); await user.save({ validateBeforeSave: false })
    res.json({ success: true, token: sign(user._id), user: safe(user) })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}

exports.getMe = async (req, res) => {
  const user = await User.findById(req.user.id).populate('savedCareers savedJobs currentRoadmap')
  res.json({ success: true, user })
}

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, { profile: req.body.profile, name: req.body.name }, { new: true })
    res.json({ success: true, user })
  } catch (err) { res.status(500).json({ success: false, message: err.message }) }
}
