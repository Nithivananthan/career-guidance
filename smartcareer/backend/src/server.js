require('dotenv').config()
const express    = require('express')
const mongoose   = require('mongoose')
const cors       = require('cors')
const helmet     = require('helmet')
const morgan     = require('morgan')
const rateLimit  = require('express-rate-limit')
const session    = require('express-session')
const passport   = require('passport')
const dns = require('node:dns/promises');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('./config/passport')

const app = express()

app.use(helmet())
app.use(morgan('dev'))
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(session({ secret: process.env.SESSION_SECRET || 'sc_secret', resave: false, saveUninitialized: false, cookie: { secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 } }))
app.use(passport.initialize())
app.use(passport.session())
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }))

app.use('/api/auth',        require('./routes/auth'))
app.use('/api/users',       require('./routes/users'))
app.use('/api/careers',     require('./routes/careers'))
app.use('/api/assessments', require('./routes/assessments'))
app.use('/api/chatbot',     require('./routes/chatbot'))
app.use('/api/roadmaps',    require('./routes/roadmaps'))
app.use('/api/jobs',        require('./routes/jobs'))
app.use('/api/admin',       require('./routes/admin'))

app.get('/api/health', (_req, res) => res.json({ status: 'OK', ai: 'Gemini', ts: Date.now() }))

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.statusCode || 500).json({ success: false, message: err.message || 'Server Error' })
})

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅  MongoDB connected')
    const PORT = process.env.PORT || 5000
    app.listen(PORT, () => console.log(`🚀  API → http://localhost:${PORT}`))
  })
  .catch(err => { console.error('❌  DB failed:', err.message); process.exit(1) })
