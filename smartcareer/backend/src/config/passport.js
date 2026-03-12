const passport       = require('passport')
const GoogleStrategy = require('passport-google-oauth20').Strategy
const User           = require('../models/User')

passport.use(new GoogleStrategy({
  clientID:     process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL:  process.env.GOOGLE_CALLBACK_URL,
}, async (_at, _rt, profile, done) => {
  try {
    let user = await User.findOne({ googleId: profile.id })
    if (!user) {
      const email = profile.emails?.[0]?.value
      user = await User.findOne({ email })
      if (user) { user.googleId = profile.id; user.avatar = user.avatar || profile.photos?.[0]?.value; await user.save() }
      else user = await User.create({ googleId: profile.id, name: profile.displayName, email, avatar: profile.photos?.[0]?.value || '', isEmailVerified: true })
    }
    return done(null, user)
  } catch (err) { return done(err, null) }
}))

passport.serializeUser((user, done)   => done(null, user._id))
passport.deserializeUser(async (id, done) => { try { done(null, await User.findById(id)) } catch (e) { done(e, null) } })
