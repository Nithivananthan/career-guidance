import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { FiSearch } from 'react-icons/fi'
import Spinner from '../components/Spinner.jsx'

const CATEGORIES = ['All','Technology','Design','Finance','Healthcare','Law','Education','Engineering','Business']

export default function CareersPage() {
  const [careers,  setCareers]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState('All')
  const [query,    setQuery]    = useState({ search:'', category:'All' })

  useEffect(() => {
    setLoading(true)
    const p = {}
    if (query.search)   p.search   = query.search
    if (query.category !== 'All') p.category = query.category
    axios.get('/api/careers', { params:p })
      .then(r => setCareers(r.data.careers || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [query])

  const growthColor = g => g === 'Very High' ? 'var(--green)' : g === 'High' ? 'var(--accent)' : g === 'Medium' ? 'var(--orange)' : 'var(--muted)'

  return (
    <div className="page">
      <div className="container">
        <div style={{ marginBottom:32 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
            <h1 style={{ fontSize:'clamp(1.8rem,4vw,2.6rem)', fontWeight:800 }}>Explore Careers</h1>
            <span className="badge badge-purple">🤖 AI Generated</span>
          </div>
          <p style={{ color:'var(--muted)', fontSize:15 }}>Gemini AI generates real-time career information tailored to your search</p>
        </div>

        {/* Search + filters */}
        <div style={{ display:'flex', gap:12, marginBottom:28, flexWrap:'wrap' }}>
          <div style={{ flex:1, minWidth:200, position:'relative' }}>
            <FiSearch size={14} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }}/>
            <input className="input" style={{ paddingLeft:40 }} placeholder="Search careers…" value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && setQuery({ search, category })}/>
          </div>
          <select className="input" style={{ width:160 }} value={category} onChange={e => { setCategory(e.target.value); setQuery({ search, category:e.target.value }) }}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => setQuery({ search, category })}>
            🤖 AI Search
          </button>
        </div>

        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:80, gap:16 }}>
            <Spinner/>
            <p style={{ color:'var(--muted)', fontSize:14 }}>Gemini AI is generating career information…</p>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:20 }}>
            {careers.map((career, i) => (
              <Link key={i} to={'/careers/' + encodeURIComponent(career.title)}
                style={{ textDecoration:'none', display:'block' }}>
                <div className="card card-hover" style={{ padding:24, height:'100%' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                    <span style={{ fontSize:32 }}>{career.emoji || '💼'}</span>
                    <span className="badge badge-purple" style={{ fontSize:10 }}>{career.category}</span>
                  </div>
                  <h3 style={{ fontWeight:700, fontSize:16, marginBottom:8, color:'var(--text)' }}>{career.title}</h3>
                  <p style={{ color:'var(--muted)', fontSize:13, lineHeight:1.6, marginBottom:14 }}>
                    {career.description?.slice(0, 100)}…
                  </p>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:14 }}>
                    {(career.requiredSkills||[]).slice(0,3).map(s => (
                      <span key={s} className="tag" style={{ fontSize:11 }}>{s}</span>
                    ))}
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:13 }}>
                    <span style={{ color:'var(--green)', fontWeight:600 }}>{career.averageSalary}</span>
                    <span style={{ color: growthColor(career.growthOutlook), fontWeight:600 }}>{career.growthOutlook}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
