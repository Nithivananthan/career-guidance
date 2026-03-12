// ─── auth.js ───────────────────────────────────────────────────────────────
const express  = require('express')
const passport = require('passport')
const jwt      = require('jsonwebtoken')
const { protect } = require('../middleware/auth')
const { register, login, getMe, updateProfile } = require('../controllers/authController')

const r = express.Router()
r.post('/register', register)
r.post('/login',    login)
r.get('/me',        protect, getMe)
r.put('/profile',   protect, updateProfile)
r.get('/google',    passport.authenticate('google', { scope: ['profile','email'] }))
r.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth_failed` }),
  (req, res) => {
    const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
    res.redirect(`${process.env.CLIENT_URL}/oauth-callback?token=${token}`)
  }
)
module.exports = r
