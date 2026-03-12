const mongoose = require('mongoose')

const careerSchema = new mongoose.Schema({
  title:        { type: String, required: true },
  category:     { type: String, required: true },
  description:  { type: String, required: true },
  emoji:        { type: String, default: '💼' },
  averageSalary:{ min: Number, max: Number },
  requiredSkills:     [String],
  recommendedDegrees: [String],
  jobRoles:           [String],
  topCompanies:       [String],
  growthOutlook:      { type: String, enum: ['Low','Medium','High','Very High'], default: 'High' },
  workEnvironment:    String,
  personalityFit:     [String],
  streamRequirements: [String],
  interestTags:       [String],
  certifications:     [String],
  resources: [{ title: String, url: String, type: String, isFree: Boolean }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

module.exports = mongoose.model('Career', careerSchema)
