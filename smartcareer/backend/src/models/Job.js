const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema({
  title:        { type: String, required: true },
  company:      { type: String, required: true },
  location:     String,
  jobType:      { type: String, enum: ['full-time','part-time','internship','contract','remote'], default: 'full-time' },
  salary:       String,
  description:  String,
  requirements: [String],
  applyUrl:     String,
  postedDate:   { type: Date, default: Date.now },
  deadline:     Date,
  category:     String,
  experienceLevel: String,
  skills:       [String],

  // Fake/Real prediction
  isFakeAnalysis: {
    score:      { type: Number, default: null },   // 0-100, higher = more likely REAL
    verdict:    { type: String, enum: ['real','fake','suspicious','unverified'], default: 'unverified' },
    reasons:    [String],
    analyzedAt: Date,
    analyzedBy: String,  // 'gemini'
  },

  isActive: { type: Boolean, default: true },
  addedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

module.exports = mongoose.model('Job', jobSchema)
