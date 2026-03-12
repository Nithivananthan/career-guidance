import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext.jsx'
import { FiClipboard, FiMap, FiMessageCircle, FiCompass, FiArrowRight, FiZap, FiBriefcase } from 'react-icons/fi'

const actions = [
  { icon:FiClipboard,     title:'Take Assessment', desc:'Find your ideal career with AI',    to:'/assessment', color:'#7c6aff' },
  { icon:FiMap,           title:'My Roadmap',      desc:'Track learning progress',           to:'/roadmap',    color:'#f5c542' },
  { icon:FiMessageCircle, title:'CareerBot AI',    desc:'Ask Gemini anything',               to:'/chatbot',    color:'#34d399' },
  { icon:FiCompass,       title:'Explore Careers', desc:'Browse 12+ career paths',           to:'/careers',    color:'#f87171' },
  { icon:FiBriefcase,     title:'Job Board',       desc:'Find jobs + detect fake postings',  to:'/jobs',       color:'#fb923c' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [roadmap, setRoadmap]   = useState(null)
  const [saved,   setSaved]     = useState([])

  useEffect(() => {
    axios.get('/api/roadmaps/my').then(r => setRoadmap(r.data.roadmap)).catch(() => {})
    axios.get('/api/users/saved-careers').then(r => setSaved(r.data.savedCareers || [])).catch(() => {})
  }, [])

  const firstName = user?.name?.split(' ')[0]

  return (
    <div className="page">
      <div className="container">

        {/* Welcome */}
        <div style={{ background:'linear-gradient(135deg,var(--bg-card),var(--bg-raised))', border:'1px solid var(--border)', borderRadius:20, padding:'40px 36px', marginBottom:40, position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-40, right:-40, width:220, height:220, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,106,255,0.15),transparent 70%)' }} />
          <div style={{ position:'absolute', bottom:-30, left:-20, width:160, height:160, borderRadius:'50%', background:'radial-gradient(circle,rgba(245,197,66,0.08),transparent 70%)' }} />
          <div style={{ position:'relative', zIndex:1 }}>
            <p style={{ color:'var(--muted)', fontSize:14, marginBottom:6 }}>Welcome back 👋</p>
            <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.4rem)', fontWeight:800, marginBottom:10 }}>{firstName}</h1>
            <p style={{ color:'var(--muted)', fontSize:15, marginBottom:20 }}>
              {user?.profile?.education
                ? `${user.profile.education} · ${user.profile.institution || 'Student'}`
                : 'Complete your profile for personalised recommendations'}
            </p>
            <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
              {!user?.profile?.skills?.length && <Link to="/profile" className="btn btn-primary"><span>Complete Profile</span><FiArrowRight /></Link>}
              <Link to="/assessment" className="btn btn-outline">Take Assessment →</Link>
            </div>
          </div>
        </div>

        {/* Roadmap progress */}
        {roadmap && (
          <div className="card" style={{ padding:28, marginBottom:40 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <FiZap size={18} color="var(--accent)" />
                <div>
                  <div style={{ fontWeight:700, fontSize:15 }}>{roadmap.title}</div>
                  <div style={{ color:'var(--muted)', fontSize:13 }}>{roadmap.milestones.filter(m=>m.isCompleted).length} / {roadmap.milestones.length} milestones complete</div>
                </div>
              </div>
              <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:30, color:'var(--accent)' }}>{roadmap.progressPercentage}%</span>
            </div>
            <div className="progress-track"><div className="progress-fill" style={{ width:`${roadmap.progressPercentage}%` }} /></div>
            <Link to="/roadmap" style={{ display:'block', textAlign:'right', marginTop:10, color:'var(--accent)', fontSize:13, fontWeight:600 }}>Continue →</Link>
          </div>
        )}

        {/* Quick Actions */}
        <h2 style={{ fontSize:20, fontWeight:700, marginBottom:20 }}>Quick Actions</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:48 }}>
          {actions.map(({ icon:Icon, title, desc, to, color }) => (
            <Link key={to} to={to} style={{ textDecoration:'none' }}>
              <div className="card" style={{ padding:24, cursor:'pointer' }}>
                <div style={{ width:42, height:42, borderRadius:10, background:`${color}18`, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16 }}>
                  <Icon size={18} color={color} />
                </div>
                <div style={{ fontWeight:700, marginBottom:4, fontSize:15 }}>{title}</div>
                <div style={{ color:'var(--muted)', fontSize:13 }}>{desc}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Saved Careers */}
        {saved.length > 0 && (
          <>
            <h2 style={{ fontSize:20, fontWeight:700, marginBottom:16 }}>Saved Careers</h2>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              {saved.map(c => <Link key={c._id} to={`/careers/${c._id}`} className="btn btn-ghost" style={{ fontSize:13 }}>{c.emoji} {c.title}</Link>)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
