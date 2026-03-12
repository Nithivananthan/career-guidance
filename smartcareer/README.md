# 🎯 SmartCareer — AI-Powered Career Guidance System
### SIH-Level Final Year Project | MERN + Gemini AI

---

## 🚀 Quick Start

```bash
# 1. Install all dependencies
cd backend  && npm install
cd ../frontend && npm install

# 2. Configure backend
cp backend/.env.example backend/.env
# Fill in: MONGO_URI, JWT_SECRET, GEMINI_API_KEY

# 3. Seed database (12 careers + sample jobs)
cd backend && node src/seed.js

# 4. Start backend (Terminal 1)
cd backend && npm start   # → http://localhost:5000

# 5. Start frontend (Terminal 2)
cd frontend && npm run dev  # → http://localhost:3000
```

---

## 🔑 Get Gemini API Key (FREE)
1. Go to https://makersuite.google.com/app/apikey
2. Sign in with Google
3. Create API Key
4. Add to backend/.env: `GEMINI_API_KEY=your_key`

---

## ✨ Features

### 🤖 Gemini AI Integration
- **CareerBot** — Full career counselor chatbot powered by Gemini
- **Assessment Analysis** — Personal AI analysis after 10-question quiz
- **Fake Job Detector** — Gemini analyzes job postings for red flags
- **Roadmap Generator** — AI creates personalized 6-month learning paths

### 🎓 Career Assessment (FIXED)
- 10 comprehensive questions (up from 8)
- Smart scoring algorithm with fallback — always returns results
- Gemini AI personal analysis: strengths, skill gaps, action plan
- Match percentage for each career

### 🔍 Job Board + Fake Job Detector
- Browse real jobs with AI authenticity scores
- "Quick Check" tab — paste any job text for instant AI analysis
- Gemini returns: verdict (real/fake/suspicious), score 0-100, red flags
- Add jobs and analyze them instantly

### 🗺️ AI Roadmap
- Select career → Gemini generates 5-milestone learning path
- Resources with free/paid tags
- Milestone unlock progression (complete step 1 to unlock step 2)
- Progress tracking with percentage

### 💬 CareerBot
- Gemini-powered career counselor
- Knows: salaries, colleges, entrance exams, skills for India
- Conversation history maintained per session

### 🔐 Auth
- Email/password registration + login
- Google OAuth (Continue with Google)
- JWT tokens

---

## 📁 Structure

```
smartcareer/
├── backend/
│   ├── src/
│   │   ├── server.js
│   │   ├── config/
│   │   │   ├── gemini.js        ← Central Gemini AI service
│   │   │   └── passport.js      ← Google OAuth
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Career.js
│   │   │   ├── Job.js           ← with fake/real analysis
│   │   │   └── Roadmap.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── assessmentController.js  ← Gemini analysis
│   │   │   ├── careerController.js      ← Smart scoring
│   │   │   ├── chatbotController.js     ← Gemini chat
│   │   │   ├── jobController.js         ← Fake job detection
│   │   │   └── roadmapController.js     ← Gemini roadmap
│   │   └── routes/
│   └── package.json   (no nodemon, pure node)
│
└── frontend/
    └── src/
        └── pages/
            ├── AssessmentPage.jsx   ← FIXED: always returns results
            ├── JobsPage.jsx         ← NEW: fake job detector
            ├── ChatbotPage.jsx      ← Gemini powered
            ├── RoadmapPage.jsx      ← AI generation
            └── Dashboard.jsx
```

---

## 🧪 Admin Account
After seeding: **admin@smartcareer.com / admin123**

## 💡 Works Without Gemini Key
All features work without GEMINI_API_KEY — AI features show smart fallback responses. Add the key to unlock full AI power.
