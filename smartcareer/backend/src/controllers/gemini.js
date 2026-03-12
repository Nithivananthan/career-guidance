const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini with your API Key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Use gemini-1.5-flash for speed and reliability
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash",
  generationConfig: { responseMimeType: "application/json" } 
});

exports.analyzeAssessment = async (answers, topPicks) => {
  const level = answers.education || "Student";
  const stream = answers.stream || "General";

  const prompt = `
    Analyze this student profile for a strategic career roadmap.
    Current Education Level: ${level}
    Current Stream: ${stream}
    Assessment Data: ${JSON.stringify(answers)}
    Top Career Matches: ${topPicks.map(p => p.title).join(', ')}

    INSTRUCTIONS:
    1. If the user is in 10th or 12th: The "recommendedPath" MUST focus on 11th/12th streams or specific Undergraduate Degrees (e.g., B.Tech, B.Com, MBBS, BCA).
    2. If the user is in College/UG/PG: The "recommendedPath" MUST focus on Professional Domains (e.g., MERN Stack, Data Science, AWS Cloud) and Certifications.
    3. Return ONLY a JSON object.

    JSON Structure:
    {
      "summary": "A 2-sentence personality and fit profile.",
      "pathwayTitle": "Short title like 'Engineering Pathway' or 'Design Specialization'",
      "recommendedPath": ["Specific Path 1", "Specific Path 2"],
      "immediateActions": ["Action 1", "Action 2"],
      "topCareerReason": "Why the #1 match fitsclea their current education level specifically."
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    return JSON.parse(responseText);
  } catch (e) {
    console.error("AI Analysis Error:", e.message);
    // Fallback object to prevent frontend crash
    return { 
      summary: "Your profile indicates a strong match for technical and analytical roles.", 
      pathwayTitle: "Personalized Growth Path",
      recommendedPath: ["Further study in chosen domain", "Skill building via online courses"],
      immediateActions: ["Research top colleges for this field", "Start a basic project"],
      topCareerReason: "Matches your stated interests and educational background."
    };
  }
};