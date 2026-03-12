const Career = require('../models/Career');
const User = require('../models/User');
const gemini = require('../config/gemini');

exports.submitAssessment = async (req, res) => {
  try {
    const { answers } = req.body;
    const all = await Career.find({ isActive: true });

    if (!all.length) return res.status(400).json({ success: false, message: 'Career database is empty.' });

    let recommendations = [];
    let aiAnalysis = null;

    try {
      // 🤖 Step 1: Get AI Ranking
      const aiRanking = await gemini.recommendCareersAI(answers, all);
      recommendations = aiRanking
        .filter(r => r.index >= 0 && r.index < all.length)
        .map(r => ({
          ...all[r.index].toObject(),
          matchScore: r.matchScore || 75,
          matchReason: r.matchReason || 'Matches your profile.'
        })).slice(0, 6);

      // 🤖 Step 2: Get Personal Analysis
      aiAnalysis = await gemini.analyzeAssessment(answers, recommendations.slice(0, 3));
      
    } catch (aiErr) {
      console.error("AI Logic Error (Check API Key):", aiErr.message);
      // Fallback: If AI fails, just give them the first 6 careers so the app doesn't break
      recommendations = all.slice(0, 6).map(c => ({ ...c.toObject(), matchScore: 70 }));
    }

    // 💾 Step 3: Save results to User if logged in
    if (req.user) {
      await User.findByIdAndUpdate(req.user.id, {
        $push: {
          assessmentResults: {
            answers,
            aiAnalysis: aiAnalysis ? JSON.stringify(aiAnalysis) : "AI analysis skipped",
            completedAt: new Date()
          }
        }
      });
    }

    res.json({ 
      success: true, 
      recommendations, 
      aiAnalysis, 
      aiPowered: !!aiAnalysis 
    });

  } catch (err) {
    console.error('Final Controller Error:', err.message);
    res.status(500).json({ success: false, message: 'Server processing error.' });
  }
};