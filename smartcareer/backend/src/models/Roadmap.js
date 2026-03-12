const mongoose = require('mongoose')

const roadmapSchema = new mongoose.Schema({
  user:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:  { type: String, required: true },
  targetCareer: String,
  totalDuration: { type: String, default: '6 months' },
  aiGenerated:   { type: Boolean, default: true },
  missingSkills: [String],
  milestones: [{
    month:       Number,
    title:       String,
    goal:        String,
    description: String,
    type:        { type: String, enum: ['course','skill','project','certification','experience'], default: 'course' },
    isCompleted: { type: Boolean, default: false },
    completedAt: Date,
    resources:   [{ title: String, url: String, platform: String, isFree: Boolean }],
  }],
  progressPercentage: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

// Progress Calculator
roadmapSchema.methods.calcProgress = function () {
  const total = this.milestones.length
  const done  = this.milestones.filter(m => m.isCompleted).length
  this.progressPercentage = total > 0 ? Math.round((done / total) * 100) : 0
  return this.progressPercentage
}

module.exports = mongoose.model('Roadmap', roadmapSchema)