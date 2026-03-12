import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import Spinner from '../components/Spinner.jsx'

const Qs = [
  { id: 'education',   text: 'What is your current education level?',         category: 'Profile',     emoji: '🎓', options: ['10th (Secondary)','12th (Higher Secondary)','Diploma','Undergraduate (UG)','Postgraduate (PG)','Working Professional'] },
  { id: 'stream',      text: 'What is your stream or field of study?',        category: 'Profile',     emoji: '📚', options: ['Science (PCM — Physics, Chemistry, Maths)','Science (PCB — Physics, Chemistry, Biology)','Commerce (with/without Maths)','Arts / Humanities','Computer Science / IT','Engineering / Technology','Other / Not Sure'] },
  { id: 'activities',  text: 'Which activities do you enjoy the most?',       category: 'Interests',   emoji: '⭐', options: ['Coding & Building Tech Projects','Analysing Data & Finding Patterns','Designing & Creating Visuals','Helping & Guiding People','Managing Teams & Leading Projects','Writing, Research & Communication','Science Experiments & Lab Work','Business & Entrepreneurship'] },
  { id: 'workStyle',   text: 'How do you prefer to work?',                    category: 'Personality', emoji: '🧠', options: ['Independently with full ownership','In a collaborative team','Mix — team and solo','Leading and directing a team','Helping others one-on-one'] },
  { id: 'problemType', text: 'What kind of problems excite you?',             category: 'Interests',   emoji: '🔍', options: ['Technical & Logical (coding, systems)','Creative & Design (visual, UX)','People & Social (counseling, HR)','Business & Strategy (market, growth)','Scientific & Research (experiments, data)','Legal & Analytical (policy, law)','Teaching & Mentoring'] },
  { id: 'skills',      text: 'Which skill do you have or want to develop?',   category: 'Skills',      emoji: '🛠️', options: ['Programming & Software Development','Data Analysis & Machine Learning','UI/UX Design & Figma','Communication & Public Speaking','Project & Product Management','Scientific Research','Financial Analysis','Creative Content & Marketing'] },
  { id: 'values',      text: 'What matters most to you in your career?',      category: 'Values',      emoji: '💎', options: ['High Salary & Financial Growth','Work-Life Balance & Flexibility','Making a Difference in Society','Job Security & Stability','Creative Freedom & Innovation','Leadership & Power','Learning & Continuous Growth','Recognition & Status'] },
  { id: 'techLevel',   text: 'How comfortable are you with technology?',      category: 'Skills',      emoji: '💻', options: ['Very — I love tech and build things','Comfortable — I use tech daily & learn fast','Moderate — I know basics and can learn','Not very comfortable — I prefer non-tech roles'] },
  { id: 'location',    text: 'Where do you prefer to work?',                  category: 'Lifestyle',   emoji: '🌍', options: ['Metro city (Mumbai, Bangalore, Delhi)','Tier 2 city (Pune, Hyderabad, Chennai)','Work from home / Remote','Willing to relocate anywhere','Abroad / International'] },
  { id: 'timeline',    text: 'When do you want to start your career?',        category: 'Timeline',    emoji: '⏰', options: ['Right now — actively job hunting','In 6 months — finishing studies soon','In 1-2 years — still studying','After further education (PG/MBA)','Exploring options — not decided yet'] },
]

const VERDICT_CONFIG = {
  real:       { color: 'var(--green)',    bg: 'rgba(52,211,153,0.1)',   icon: '✅', label: 'REAL JOB' },
  suspicious: { color: 'var(--orange)',   bg: 'rgba(251,146,60,0.1)',   icon: '⚠️', label: 'SUSPICIOUS' },
  fake:       { color: 'var(--red)',      bg: 'rgba(248,113,113,0.1)',  icon: '🚨', label: 'LIKELY FAKE' },
  unverified: { color: 'var(--muted)',    bg: 'rgba(107,107,143,0.1)', icon: '❓', label: 'UNVERIFIED' },
}

export default function AssessmentPage() {
  const navigate = useNavigate()
  const [step,    setStep]    = useState('quiz')     // quiz | loading | results
  const [cur,     setCur]     = useState(0)
  const [answers, setAnswers] = useState({})
  const [results, setResults] = useState(null)
  const [error,   setError]   = useState('')

  const q        = Qs[cur]
  const progress = ((cur) / Qs.length) * 100

  const pick = async (option) => {
    const next = { ...answers, [q.id]: option }
    setAnswers(next)

    if (cur + 1 < Qs.length) {
      setCur(c => c + 1)
      return
    }

    // All 10 questions answered — submit
    setStep('loading')
    setError('')

    try {
      const { data } = await axios.post('/api/assessments/submit', { answers: next })

      if (!data.success) {
        setError(data.message || 'Something went wrong')
        setStep('quiz')
        return
      }

      setResults({
        recommendations: data.recommendations || [],
        aiAnalysis:      data.aiAnalysis       || null,
        answers:         next,
      })
      setStep('results')
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to get results. Check that MongoDB is running and seeded.'
      setError(msg)
      setStep('quiz')
      setCur(Qs.length - 1)  // stay on last question so user can retry
    }
  }

  const restart = () => { setStep('quiz'); setCur(0); setAnswers({}); setResults(null); setError('') }

  // ── Loading ───────────────────────────────────────────────
  if (step === 'loading') return (
    <div style={{ minHeight:'calc(100vh - 64px)', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:24, padding:24 }}>
      <div style={{ width:64, height:64, border:'4px solid rgba(255,255,255,0.07)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin .8s linear infinite' }} />
      <div style={{ textAlign:'center' }}>
        <h2 style={{ fontWeight:800, fontSize:22, marginBottom:8 }}>Analysing Your Profile</h2>
        <p style={{ color:'var(--muted)', fontSize:15 }}>Gemini AI is finding your perfect career matches…</p>
        <div style={{ display:'flex', gap:6, justifyContent:'center', marginTop:16 }}>
          {['Scoring careers','Running AI analysis','Generating insights'].map((t,i) => (
            <span key={i} className="badge badge-purple" style={{ animation:`pulse 1.5s ease infinite ${i*0.3}s` }}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  )

  // ── Results ───────────────────────────────────────────────
  if (step === 'results' && results) {
    const ai = results.aiAnalysis
    return (
      <div className="page fade-up">
        <div className="container" style={{ maxWidth:1000 }}>

          {/* Hero */}
          <div style={{ textAlign:'center', marginBottom:48 }}>
            <div style={{ fontSize:60, marginBottom:16 }}>🎯</div>
            <h1 style={{ fontSize:'clamp(1.8rem,4vw,2.8rem)', fontWeight:800, marginBottom:12 }}>Your Career Matches</h1>
            <p style={{ color:'var(--muted)', fontSize:16, maxWidth:500, margin:'0 auto' }}>Based on your assessment answers — powered by Gemini AI</p>
          </div>

          {/* AI Personal Analysis */}
          {ai && (
            <div style={{ background:'linear-gradient(135deg, rgba(124,106,255,0.08), rgba(245,197,66,0.05))', border:'1px solid rgba(124,106,255,0.2)', borderRadius:16, padding:28, marginBottom:36 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
                <div style={{ width:36, height:36, borderRadius:8, background:'rgba(124,106,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🤖</div>
                <div>
                  <div style={{ fontWeight:700, fontFamily:"'Syne',sans-serif" }}>Gemini AI Personal Analysis</div>
                  <div style={{ color:'var(--muted)', fontSize:12 }}>Personalized insights just for you</div>
                </div>
                <span className="badge badge-purple" style={{ marginLeft:'auto' }}>AI Powered</span>
              </div>

              {ai.summary && <p style={{ color:'var(--text)', lineHeight:1.7, marginBottom:20, fontSize:15 }}>{ai.summary}</p>}

              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16, marginBottom:20 }}>
                {ai.strengths?.length > 0 && (
                  <div style={{ background:'rgba(52,211,153,0.06)', borderRadius:10, padding:16, border:'1px solid rgba(52,211,153,0.12)' }}>
                    <div style={{ fontWeight:700, color:'var(--green)', marginBottom:10, fontSize:13 }}>✨ YOUR STRENGTHS</div>
                    {ai.strengths.map((s,i) => <div key={i} style={{ color:'var(--text)', fontSize:13, marginBottom:5, display:'flex', gap:8 }}><span style={{ color:'var(--green)' }}>•</span>{s}</div>)}
                  </div>
                )}
                {ai.skillGaps?.length > 0 && (
                  <div style={{ background:'rgba(251,146,60,0.06)', borderRadius:10, padding:16, border:'1px solid rgba(251,146,60,0.12)' }}>
                    <div style={{ fontWeight:700, color:'var(--orange)', marginBottom:10, fontSize:13 }}>📈 SKILLS TO DEVELOP</div>
                    {ai.skillGaps.map((s,i) => <div key={i} style={{ color:'var(--text)', fontSize:13, marginBottom:5, display:'flex', gap:8 }}><span style={{ color:'var(--orange)' }}>•</span>{s}</div>)}
                  </div>
                )}
                {ai.immediateActions?.length > 0 && (
                  <div style={{ background:'rgba(96,165,250,0.06)', borderRadius:10, padding:16, border:'1px solid rgba(96,165,250,0.12)' }}>
                    <div style={{ fontWeight:700, color:'var(--blue)', marginBottom:10, fontSize:13 }}>🚀 IMMEDIATE ACTIONS</div>
                    {ai.immediateActions.map((s,i) => <div key={i} style={{ color:'var(--text)', fontSize:13, marginBottom:5, display:'flex', gap:8 }}><span style={{ color:'var(--blue)' }}>{i+1}.</span>{s}</div>)}
                  </div>
                )}
              </div>

              {ai.topCareerReason && (
                <div style={{ background:'rgba(245,197,66,0.06)', borderRadius:10, padding:14, border:'1px solid rgba(245,197,66,0.15)' }}>
                  <span style={{ fontWeight:700, color:'var(--accent)', fontSize:12 }}>⭐ WHY YOUR TOP MATCH IS PERFECT: </span>
                  <span style={{ color:'var(--text)', fontSize:14 }}>{ai.topCareerReason}</span>
                </div>
              )}
            </div>
          )}

          {/* Career Cards */}
          {results.recommendations.length > 0 ? (
            <>
              <h2 style={{ fontWeight:800, fontSize:20, marginBottom:20 }}>Top Career Matches</h2>
              <div className="grid-2" style={{ marginBottom:40 }}>
                {results.recommendations.map((c, i) => (
                  <div key={c._id} className="card" style={{ padding:24, position:'relative', border: i===0 ? '1.5px solid rgba(245,197,66,0.4)' : undefined }}>
                    {i === 0 && <span className="badge badge-accent" style={{ position:'absolute', top:-11, left:'50%', transform:'translateX(-50%)' }}>⭐ Best Match</span>}
                    {i === 1 && <span className="badge badge-purple" style={{ position:'absolute', top:-11, left:'50%', transform:'translateX(-50%)' }}>2nd Match</span>}

                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <span style={{ fontSize:28 }}>{c.emoji || '💼'}</span>
                        <div>
                          <span className="badge badge-purple" style={{ marginBottom:4, display:'block' }}>{c.category}</span>
                        </div>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:26, color:'var(--green)' }}>{c.matchScore}%</div>
                        <div style={{ fontSize:11, color:'var(--muted)' }}>match</div>
                      </div>
                    </div>

                    <div style={{ marginBottom:6, height:4, background:'var(--bg-raised)', borderRadius:999, overflow:'hidden' }}>
                      <div style={{ height:'100%', width:`${c.matchScore}%`, background:`linear-gradient(90deg,var(--accent-2),var(--accent))`, borderRadius:999 }} />
                    </div>

                    <h3 style={{ fontWeight:700, fontSize:18, margin:'12px 0 8px' }}>{c.title}</h3>
                    <p style={{ color:'var(--muted)', fontSize:13, lineHeight:1.65, marginBottom:16 }}>{c.description}</p>

                    {c.averageSalary?.min && (
                      <div style={{ marginBottom:14, padding:'8px 12px', background:'rgba(52,211,153,0.06)', borderRadius:8, border:'1px solid rgba(52,211,153,0.12)' }}>
                        <span style={{ fontSize:12, color:'var(--muted)' }}>Avg Salary: </span>
                        <span style={{ fontSize:13, fontWeight:700, color:'var(--green)' }}>
                          ₹{(c.averageSalary.min/100000).toFixed(0)}L – ₹{(c.averageSalary.max/100000).toFixed(0)}L / year
                        </span>
                      </div>
                    )}

                    <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:16 }}>
                      {(c.requiredSkills || []).slice(0,4).map(s => <span key={s} className="tag">{s}</span>)}
                    </div>

                    <div style={{ display:'flex', gap:8 }}>
                      <Link to={`/careers/${c._id}`} className="btn btn-primary" style={{ flex:1, justifyContent:'center', fontSize:13 }}>Explore →</Link>
                      <Link to="/roadmap" className="btn btn-ghost" style={{ fontSize:13 }}>Roadmap</Link>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ textAlign:'center', padding:'40px 0', color:'var(--muted)' }}>
              <p style={{ fontSize:16, marginBottom:16 }}>No specific matches found. Explore all careers below!</p>
            </div>
          )}

          {/* CTA */}
          <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', paddingTop:8 }}>
            <button onClick={restart} className="btn btn-ghost">🔄 Retake Assessment</button>
            <Link to="/careers"  className="btn btn-outline">Browse All Careers</Link>
            <Link to="/chatbot"  className="btn btn-primary">💬 Chat with CareerBot</Link>
          </div>
        </div>
      </div>
    )
  }

  // ── Quiz ──────────────────────────────────────────────────
  return (
    <div style={{ minHeight:'calc(100vh - 64px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'40px 24px' }}>
      <div style={{ width:'100%', maxWidth:600 }}>

        {/* Error banner */}
        {error && (
          <div style={{ background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.2)', borderRadius:10, padding:'12px 16px', marginBottom:20, color:'var(--red)', fontSize:14 }}>
            ⚠️ {error}
          </div>
        )}

        {/* Progress */}
        <div style={{ marginBottom:36 }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10, fontSize:13 }}>
            <span style={{ color:'var(--muted)' }}>Question <strong style={{ color:'var(--text)' }}>{cur + 1}</strong> of {Qs.length}</span>
            <span className="badge badge-accent">{q.category}</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width:`${progress}%` }} />
          </div>
        </div>

        {/* Question card */}
        <div className="card-flat" style={{ padding:'36px 32px' }}>
          <div style={{ fontSize:40, marginBottom:16 }}>{q.emoji}</div>
          <h2 style={{ fontSize:'clamp(1.05rem,2.5vw,1.3rem)', fontWeight:700, marginBottom:28, lineHeight:1.4 }}>{q.text}</h2>

          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {q.options.map((opt, idx) => (
              <button key={opt} onClick={() => pick(opt)}
                style={{ padding:'13px 18px', borderRadius:10, border:'1.5px solid var(--border)', background:'var(--bg-raised)', color:'var(--text)', fontSize:14, fontWeight:500, textAlign:'left', cursor:'pointer', transition:'all .15s', display:'flex', alignItems:'center', gap:12 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.color='var(--accent)'; e.currentTarget.style.background='rgba(245,197,66,0.04)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)';  e.currentTarget.style.color='var(--text)';   e.currentTarget.style.background='var(--bg-raised)' }}
              >
                <span style={{ width:24, height:24, borderRadius:6, border:'1.5px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'var(--muted)', flexShrink:0 }}>
                  {String.fromCharCode(65 + idx)}
                </span>
                {opt}
              </button>
            ))}
          </div>

          {cur > 0 && (
            <button onClick={() => setCur(c => c - 1)} style={{ marginTop:20, background:'none', border:'none', color:'var(--muted)', fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
              ← Previous question
            </button>
          )}
        </div>

        <p style={{ textAlign:'center', color:'var(--muted)', fontSize:12, marginTop:16 }}>
          {Qs.length - cur - 1} questions remaining • Results powered by Gemini AI
        </p>
      </div>
    </div>
  )
}
