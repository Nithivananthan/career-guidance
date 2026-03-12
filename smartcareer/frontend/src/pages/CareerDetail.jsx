import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'
import { FiArrowLeft, FiExternalLink, FiZap } from 'react-icons/fi'
import Spinner from '../components/Spinner.jsx'

export default function CareerDetail() {
  const { title }  = useParams()
  const { user }   = useAuth()
  const [career,   setCareer]   = useState(null)
  const [skillGap, setSkillGap] = useState(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    axios.get('/api/careers/' + title)
      .then(r => { setCareer(r.data.career); setSkillGap(r.data.skillGap || null) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [title])

  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:80, gap:16 }}>
      <Spinner/>
      <p style={{ color:'var(--muted)', fontSize:14 }}>Gemini AI is loading career details…</p>
    </div>
  )
  if (!career) return (
    <div style={{ padding:80, textAlign:'center' }}>
      <h2>Career not found</h2>
      <Link to="/careers" className="btn btn-outline" style={{ marginTop:24, display:'inline-flex' }}>← Back</Link>
    </div>
  )

  const Pills = ({ items, color }) => (
    <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
      {(items||[]).map(item => (
        <span key={item} className="tag" style={{ color, borderColor:color+'30', background:color+'10' }}>{item}</span>
      ))}
    </div>
  )

  const Section = ({ title, children }) => (
    <div style={{ marginBottom:24 }}>
      <h3 style={{ fontWeight:700, fontSize:13, color:'var(--muted)', marginBottom:12, textTransform:'uppercase', letterSpacing:'.06em' }}>{title}</h3>
      {children}
    </div>
  )

  const salaryDisplay = career.averageSalary?.display || career.averageSalary || null

  return (
    <div className="page">
      <div className="container" style={{ maxWidth:900 }}>
        <Link to="/careers" style={{ display:'inline-flex', alignItems:'center', gap:8, color:'var(--muted)', fontSize:14, marginBottom:28 }}>
          <FiArrowLeft size={14}/> Back to Careers
        </Link>

        {/* Header */}
        <div className="card" style={{ padding:'36px 40px', marginBottom:24 }}>
          <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:20, marginBottom:28 }}>
            <div>
              <div style={{ display:'flex', gap:8, marginBottom:12 }}>
                <span className="badge badge-purple">{career.category}</span>
                <span className="badge badge-accent">🤖 AI Generated</span>
              </div>
              <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.4rem)', fontWeight:800, marginBottom:12 }}>
                {career.emoji || '💼'} {career.title}
              </h1>
              <p style={{ color:'var(--muted)', fontSize:15, lineHeight:1.75, maxWidth:580 }}>{career.description}</p>
            </div>
            {user && (
              <Link to="/roadmap" className="btn btn-primary" style={{ alignSelf:'flex-start' }}>
                <FiZap size={13}/> Get AI Roadmap
              </Link>
            )}
          </div>

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:14 }}>
            {[
              { l:'Avg Salary',    v: salaryDisplay,        c:'var(--green)'  },
              { l:'Growth',        v: career.growthOutlook, c:'var(--accent)' },
              { l:'Work Env',      v: career.workEnvironment, c:'var(--blue)' },
            ].filter(s => s.v).map(s => (
              <div key={s.l} style={{ padding:'14px 16px', background:'var(--bg-raised)', borderRadius:10, border:'1px solid var(--border)' }}>
                <div style={{ fontSize:10, color:'var(--muted)', fontWeight:600, marginBottom:4, textTransform:'uppercase' }}>{s.l}</div>
                <div style={{ fontWeight:700, color:s.c, fontSize:14 }}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
          {/* Left */}
          <div>
            <div className="card" style={{ padding:28, marginBottom:20 }}>
              <Section title="Required Skills">
                <Pills items={career.requiredSkills} color="var(--accent-2)"/>
              </Section>
              <Section title="Job Roles">
                <Pills items={career.jobRoles} color="var(--green)"/>
              </Section>
              {career.certifications?.length > 0 && (
                <Section title="Certifications">
                  <Pills items={career.certifications} color="var(--accent)"/>
                </Section>
              )}
            </div>
            {career.topCompanies?.length > 0 && (
              <div className="card" style={{ padding:28 }}>
                <Section title="Top Companies Hiring">
                  <Pills items={career.topCompanies} color="var(--orange)"/>
                </Section>
              </div>
            )}
          </div>

          {/* Right */}
          <div>
            {/* Gemini Skill Gap */}
            {skillGap ? (
              <div style={{ background:'linear-gradient(135deg,rgba(124,106,255,0.08),rgba(245,197,66,0.04))', border:'1px solid rgba(124,106,255,0.2)', borderRadius:14, padding:24, marginBottom:20 }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
                  <span style={{ fontSize:22 }}>🤖</span>
                  <div>
                    <div style={{ fontWeight:700, fontSize:15 }}>Gemini AI — Your Skill Gap</div>
                    <div style={{ fontSize:12, color:'var(--muted)' }}>Personalised for your profile</div>
                  </div>
                  <span className="badge badge-purple" style={{ marginLeft:'auto' }}>AI</span>
                </div>

                <div style={{ marginBottom:16 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6, fontSize:13 }}>
                    <span style={{ color:'var(--muted)' }}>Readiness</span>
                    <span style={{ fontWeight:700, color:'var(--accent)' }}>{skillGap.readinessScore}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width:skillGap.readinessScore + '%' }}/>
                  </div>
                  {skillGap.timeToReady && (
                    <div style={{ fontSize:12, color:'var(--muted)', marginTop:6 }}>
                      ⏱️ Time to job-ready: <strong style={{ color:'var(--text)' }}>{skillGap.timeToReady}</strong>
                    </div>
                  )}
                </div>

                {skillGap.hasSkills?.length > 0 && (
                  <div style={{ marginBottom:12 }}>
                    <div style={{ fontSize:11, fontWeight:700, color:'var(--green)', marginBottom:6 }}>✅ YOU ALREADY HAVE</div>
                    {skillGap.hasSkills.map((s,i) => <div key={i} style={{ fontSize:13, marginBottom:3 }}>• {s}</div>)}
                  </div>
                )}
                {skillGap.missingSkills?.length > 0 && (
                  <div style={{ marginBottom:12 }}>
                    <div style={{ fontSize:11, fontWeight:700, color:'var(--orange)', marginBottom:6 }}>📈 YOU NEED TO LEARN</div>
                    {skillGap.missingSkills.map((s,i) => <div key={i} style={{ fontSize:13, marginBottom:3 }}>• {s}</div>)}
                  </div>
                )}
                {skillGap.topCourseToStart && (
                  <div style={{ padding:'10px 14px', background:'rgba(245,197,66,0.07)', borderRadius:8, border:'1px solid rgba(245,197,66,0.15)', marginBottom:10 }}>
                    <div style={{ fontSize:11, fontWeight:700, color:'var(--accent)', marginBottom:4 }}>🚀 START HERE</div>
                    <div style={{ fontSize:13 }}>{skillGap.topCourseToStart}</div>
                  </div>
                )}
                {skillGap.encouragement && (
                  <div style={{ fontSize:13, color:'var(--muted)', fontStyle:'italic' }}>💬 {skillGap.encouragement}</div>
                )}
              </div>
            ) : user ? (
              <div style={{ background:'rgba(107,107,143,0.06)', border:'1px solid rgba(107,107,143,0.15)', borderRadius:12, padding:20, marginBottom:20, fontSize:13, color:'var(--muted)', textAlign:'center' }}>
                <div style={{ fontSize:24, marginBottom:8 }}>🤖</div>
                Add skills to your <Link to="/profile" style={{ color:'var(--accent)' }}>Profile</Link> for AI skill gap analysis.
              </div>
            ) : (
              <div style={{ background:'rgba(107,107,143,0.06)', border:'1px solid rgba(107,107,143,0.15)', borderRadius:12, padding:20, marginBottom:20, fontSize:13, color:'var(--muted)', textAlign:'center' }}>
                <Link to="/login" style={{ color:'var(--accent)' }}>Login</Link> for personalised AI skill gap analysis.
              </div>
            )}

            {career.resources?.length > 0 && (
              <div className="card" style={{ padding:24 }}>
                <h3 style={{ fontWeight:700, fontSize:13, color:'var(--muted)', marginBottom:14, textTransform:'uppercase', letterSpacing:'.06em' }}>Learning Resources</h3>
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {career.resources.map((r,i) => (
                    <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                      style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 14px', background:'var(--bg-raised)', borderRadius:8, border:'1px solid var(--border)', color:'var(--text)', fontSize:13, textDecoration:'none' }}>
                      <span>{r.title}</span>
                      <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                        {r.isFree && <span className="badge badge-green">Free</span>}
                        <FiExternalLink size={11} color="var(--muted)"/>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display:'flex', gap:12, justifyContent:'center', marginTop:28, flexWrap:'wrap' }}>
          <Link to="/assessment" className="btn btn-ghost">Take Assessment</Link>
          {user && <Link to="/roadmap" className="btn btn-primary"><FiZap size={14}/> Generate AI Roadmap</Link>}
          <Link to="/chatbot" className="btn btn-outline">Ask CareerBot</Link>
        </div>
      </div>
    </div>
  )
}
