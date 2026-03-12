const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const resourceSchema = new mongoose.Schema({
  title: String, url: String, platform: String, isFree: Boolean
}, { _id: false })

const milestoneSchema = new mongoose.Schema({
  month:       Number,
  title:       String,
  goal:        String,
  description: String,
  type:        String,
  isCompleted: { type: Boolean, default: false },
  completedAt: Date,
  resources:   [resourceSchema],
}, { _id: false })

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, minlength: 6 },
  googleId: { type: String, sparse: true },
  avatar:   { type: String, default: '' },
  role:     { type: String, enum: ['student','counselor','admin'], default: 'student' },

  // ✅ ADDED: This fixes the StrictPopulateError when saving/viewing careers
  savedCareers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Career' }],

  profile: {
    age:         Number,
    gender:      String,
    education:   String,
    stream:      String,
    institution: String,
    cgpa:        Number,
    skills:      [String],
    interests:   [String],
    location:    String,
    personalityType: String,
    roadmap: {
      targetCareer: String,
      title:        String,
      totalDuration:String,
      missingSkills:[String],
      milestones:   [milestoneSchema],
      generatedAt:  Date,
      aiGenerated:  Boolean,
    }
  },

  assessmentResults: [{
    completedAt: { type: Date, default: Date.now },
    answers:     { type: mongoose.Schema.Types.Mixed, default: {} },
    // ✅ ALTERED: Changed to Mixed so we can store the AI JSON object directly
    aiAnalysis:  { type: mongoose.Schema.Types.Mixed, default: {} },
  }],

  lastActive: { type: Date, default: Date.now },
}, { timestamps: true })

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password') || !this.password) return next()
  this.password = await bcrypt.hash(this.password, 10)
  next()
})

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  if (!this.password) return false
  return await bcrypt.compare(enteredPassword, this.password)
}

module.exports = mongoose.model('User', userSchema)