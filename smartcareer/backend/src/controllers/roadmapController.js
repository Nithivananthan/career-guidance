const Roadmap = require('../models/Roadmap');
const User = require('../models/User');
const { getModel, extractJSON } = require('../config/gemini');

exports.generateRoadmap = async (req, res) => {
  try {
    const { careerTitle, currentSkills } = req.body;
    if (!careerTitle) return res.status(400).json({ success: false, message: 'Career title is required' });

    const user = await User.findById(req.user.id);
    const model = getModel();

    // System Prompt for high-level technical roadmaps
    const prompt = `
      You are an expert Indian Career Mentor. Create a specialized 6-month roadmap for: ${careerTitle}.
      Context: Student is at ${user.profile.education} level with skills: ${currentSkills || 'Beginner'}.
      
      Requirements:
      1. Provide exactly 6 monthly milestones.
      2. Include REAL resource links (NPTEL, YouTube, Coursera, GeeksforGeeks).
      3. Focus on Indian market trends.

      Return ONLY a JSON object:
      {
        "title": "Mastering ${careerTitle}: 6-Month Plan",
        "targetCareer": "${careerTitle}",
        "missingSkills": ["skill1", "skill2"],
        "milestones": [
          {
            "month": 1,
            "title": "Foundation",
            "goal": "...",
            "description": "...",
            "type": "course",
            "resources": [{"title": "Resource Name", "url": "...", "platform": "...", "isFree": true}]
          }
        ]
      }`;

    const result = await model.generateContent(prompt);
    const roadmapData = extractJSON(result.response.text());

    // Deactivate previous active roadmaps
    await Roadmap.updateMany({ user: req.user.id }, { isActive: false });

    // Save to Database
    const newRoadmap = await Roadmap.create({
      user: req.user.id,
      ...roadmapData,
      isActive: true
    });

    res.status(201).json({ success: true, roadmap: newRoadmap });
  } catch (err) {
    res.status(500).json({ success: false, message: "AI Engine Busy. Try again." });
  }
};

exports.getMyRoadmap = async (req, res) => {
  try {
    const roadmap = await Roadmap.findOne({ user: req.user.id, isActive: true });
    if (!roadmap) return res.status(404).json({ success: false, message: 'No roadmap generated' });
    res.json({ success: true, roadmap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateMilestone = async (req, res) => {
  try {
    const roadmap = await Roadmap.findOne({ user: req.user.id, isActive: true });
    const month = Number(req.params.month);
    const m = roadmap.milestones.find(mile => mile.month === month);
    
    m.isCompleted = req.body.isCompleted;
    m.completedAt = req.body.isCompleted ? new Date() : undefined;
    
    roadmap.calcProgress();
    await roadmap.save();
    res.json({ success: true, roadmap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};