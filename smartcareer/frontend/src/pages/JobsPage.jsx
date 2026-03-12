import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'
import { FiSearch, FiShield, FiExternalLink, FiStar, FiRefreshCw } from 'react-icons/fi'
import Spinner from '../components/Spinner.jsx'

const VERDICT = {
  real:       { color:'var(--green)',  bg:'rgba(52,211,153,0.08)',  border:'rgba(52,211,153,0.2)',  icon:'✅', label:'REAL JOB'  },
  suspicious: { color:'var(--orange)', bg:'rgba(251,146,60,0.08)',  border:'rgba(251,146,60,0.2)',  icon:'⚠️', label:'SUSPICIOUS' },
  fake:       { color:'var(--red)',    bg:'rgba(248,113,113,0.08)', border:'rgba(248,113,113,0.2)', icon:'🚨', label:'FAKE JOB'  },
}
const EMPTY = { title:'', company:'', location:'', salary:'', jobType:'full-time', description:'', requirements:'', applyUrl:'' }

export default function JobsPage() {
  const { user }             = useAuth()
  const [jobs,    setJobs]   = useState([])
  const [loading, setLoad]   = useState(true)
  const [search,  setSearch] = useState('')
  const [filter,  setFilter] = useState('All')
  const [tab,     setTab]    = useState('browse')
  const [analyzing, setAn]   = useState({})
  const [analyses,  setAns]  = useState({})
  const [qForm,   setQForm]  = useState(EMPTY)
  const [qResult, setQRes]   = useState(null)
  const [qBusy,   setQBusy]  = useState(false)

  const fetchJobs = () => {
    setLoad(true)
    setJobs([])
    const p = {}
    if (search) p.search = search
    if (filter !== 'All') p.jobType = filter
    axios.get('/api/jobs', { params: p })
      .then(r => setJobs(r.data.jobs || []))
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoad(false))
  }

  useEffect(() => { fetchJobs() }, [])

  const analyzeJob = async (job) => {
    if (!user) { toast.error('Login to analyze'); return }
    const key = job.id || job.title
    setAn(a => ({ ...a, [key]: true }))
    try {
      const { data } = await axios.post('/api/jobs/analyze', {
        title: job.title, company: job.company, location: job.location,
        salary: job.salary, jobType: job.jobType, description: job.description,
        requirements: job.requirements, applyUrl: job.applyUrl,
      })
      setAns(a => ({ ...a, [key]: data.analysis }))
      toast.success('🤖 AI analysis done!')
    } catch { toast.error('Analysis failed') }
    finally { setAn(a => ({ ...a, [key]: false })) }
  }

  const quickCheck = async (e) => {
    e.preventDefault()
    if (!qForm.title || !qForm.company) { toast.error('Title and company required'); return }
    setQBusy(true); setQRes(null)
    try {
      const { data } = await axios.post('/api/jobs/analyze', {
        ...qForm,
        requirements: qForm.requirements.split('\n').filter(Boolean),
      })
      setQRes(data.analysis)
      toast.success('🤖 Gemini analysis done!')
    } catch { toast.error('Analysis failed') }
    finally { setQBusy(false) }
  }

  const sf = k => e => setQForm(f => ({ ...f, [k]: e.target.value }))
  const inp = { width:'100%', padding:'10px 14px', background:'var(--bg-raised)', border:'1.5px solid var(--border)', borderRadius:8, color:'var(--text)', fontSize:14, outline:'none' }

  const AnalysisCard = ({ a }) => {
    if (!a) return null
    const v = VERDICT[a.verdict] || VERDICT.suspicious
    return (
      <div style={{ background:v.bg, border:'1px solid ' + v.border, borderRadius:12, padding:16, marginTop:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
          <span style={{ fontSize:18 }}>{v.icon}</span>
          <span style={{ fontWeight:800, color:v.color }}>{v.label}</span>
          <span style={{ color:v.color, fontWeight:800, fontSize:22, marginLeft:'auto' }}>{a.score}/100</span>
        </div>
        <div style={{ height:5, background:'rgba(255,255,255,0.07)', borderRadius:999, marginBottom:12, overflow:'hidden' }}>
          <div style={{ height:'100%', width:a.score + '%', background:v.color, borderRadius:999 }}/>
        </div>
        {a.reasons?.length > 0    && <div style={{ marginBottom:8 }}>{a.reasons.map((r,i)    => <div key={i} style={{ fontSize:13, marginBottom:3 }}>• {r}</div>)}</div>}
        {a.redFlags?.length > 0   && <div style={{ marginBottom:8 }}><div style={{ fontSize:11, fontWeight:700, color:'var(--red)',   marginBottom:4 }}>🚩 RED FLAGS</div>  {a.redFlags.map((r,i)   => <div key={i} style={{ fontSize:13, color:'var(--red)',   marginBottom:3 }}>• {r}</div>)}</div>}
        {a.greenFlags?.length > 0 && <div style={{ marginBottom:8 }}><div style={{ fontSize:11, fontWeight:700, color:'var(--green)', marginBottom:4 }}>✅ GOOD SIGNS</div>{a.greenFlags.map((r,i) => <div key={i} style={{ fontSize:13, color:'var(--green)', marginBottom:3 }}>• {r}</div>)}</div>}
        {a.advice && <div style={{ fontSize:12, color:'var(--muted)', fontStyle:'italic', padding:'8px 12px', background:'rgba(255,255,255,0.03)', borderRadius:8, marginTop:6 }}>💡 {a.advice}</div>}
      </div>
    )
  }

  const JobCard = ({ job }) => {
    const key      = job.id || job.title
    const analysis = analyses[key]
    const v        = analysis ? (VERDICT[analysis.verdict] || VERDICT.suspicious) : null
    const isAIRec  = job.aiRecommended
    return (
      <div className="card" style={{ padding:24, border: isAIRec ? '1.5px solid rgba(245,197,66,0.3)' : job.isFake ? '1px solid rgba(248,113,113,0.2)' : undefined }}>
        {isAIRec && (
          <div style={{ marginBottom:10, display:'flex', alignItems:'center', gap:8 }}>
            <span className="badge badge-accent"><FiStar size={10}/> AI Recommended For You</span>
            {job.matchScore && <span style={{ fontSize:13, fontWeight:700, color:'var(--green)' }}>{job.matchScore}% match</span>}
          </div>
        )}
        {isAIRec && job.matchReason && (
          <div style={{ background:'rgba(245,197,66,0.06)', border:'1px solid rgba(245,197,66,0.12)', borderRadius:8, padding:'8px 12px', marginBottom:12, fontSize:13, color:'var(--muted)' }}>
            🤖 {job.matchReason}
          </div>
        )}
        {job.isFake && !analysis && (
          <div style={{ marginBottom:10 }}>
            <span className="badge badge-red">⚠️ Possibly Fake — Click AI Check</span>
          </div>
        )}

        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:16, flexWrap:'wrap' }}>
          <div style={{ flex:1 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6, flexWrap:'wrap' }}>
              <h3 style={{ fontWeight:700, fontSize:16 }}>{job.title}</h3>
              {v && <span style={{ fontSize:11, fontWeight:700, color:v.color, padding:'2px 8px', background:v.bg, borderRadius:99 }}>{v.icon} {v.label}</span>}
            </div>
            <div style={{ color:'var(--muted)', fontSize:14, marginBottom:8 }}>
              <strong style={{ color:'var(--text)' }}>{job.company}</strong>
              {job.location && <span> · {job.location}</span>}
              {job.postedDate && <span> · {job.postedDate}</span>}
            </div>
            {job.salary && <div style={{ color:'var(--green)', fontWeight:600, fontSize:14, marginBottom:8 }}>💰 {job.salary}</div>}
            {job.description && <p style={{ color:'var(--muted)', fontSize:13, lineHeight:1.6, marginBottom:10 }}>{job.description.slice(0,160)}{job.description.length > 160 ? '…' : ''}</p>}
            <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
              <span className="badge badge-blue">{job.jobType}</span>
              {(job.skills||[]).slice(0,3).map(s => <span key={s} className="tag" style={{ fontSize:11 }}>{s}</span>)}
            </div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8, flexShrink:0 }}>
            {job.applyUrl && (
              <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize:13, padding:'8px 16px' }}>
                Apply <FiExternalLink size={11}/>
              </a>
            )}
            <button onClick={() => analyzeJob(job)} className="btn btn-outline" style={{ fontSize:13, padding:'8px 16px' }} disabled={!!analyzing[key]}>
              {analyzing[key] ? <><Spinner size={12}/> Checking…</> : <><FiShield size={12}/> AI Check</>}
            </button>
          </div>
        </div>
        {analysis && <AnalysisCard a={analysis}/>}
      </div>
    )
  }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth:960 }}>
        <div style={{ marginBottom:24 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:8 }}>
            <h1 style={{ fontSize:'clamp(1.8rem,4vw,2.4rem)', fontWeight:800 }}>Jobs + AI Fake Detector</h1>
            <span className="badge badge-purple">🤖 AI Powered</span>
          </div>
          <p style={{ color:'var(--muted)', fontSize:15 }}>Gemini AI generates real job listings, recommends matches for your profile, and detects fake postings</p>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', gap:4, borderBottom:'1px solid var(--border)', marginBottom:28 }}>
          {[{k:'browse',l:'📋 Browse Jobs'},{k:'check',l:'🤖 Check Any Job'}].map(t => (
            <button key={t.k} onClick={() => setTab(t.k)}
              style={{ padding:'10px 18px', border:'none', background:'none', cursor:'pointer', fontSize:14, fontWeight:600, color:tab===t.k?'var(--accent)':'var(--muted)', borderBottom:'2px solid ' + (tab===t.k?'var(--accent)':'transparent'), transition:'all .15s', marginBottom:-1 }}>
              {t.l}
            </button>
          ))}
        </div>

        {/* BROWSE TAB */}
        {tab === 'browse' && (
          <>
            <div style={{ display:'flex', gap:12, marginBottom:24, flexWrap:'wrap' }}>
              <div style={{ flex:1, minWidth:200, position:'relative' }}>
                <FiSearch size={14} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }}/>
                <input className="input" style={{ paddingLeft:40 }} placeholder="Search jobs…" value={search} onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && fetchJobs()}/>
              </div>
              <select className="input" style={{ width:160 }} value={filter} onChange={e => setFilter(e.target.value)}>
                {['All','full-time','part-time','internship','contract','remote'].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <button className="btn btn-primary" onClick={fetchJobs} disabled={loading}>
                {loading ? <Spinner size={14}/> : <><FiRefreshCw size={13}/> Generate Jobs</>}
              </button>
            </div>

            {loading ? (
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', padding:60, gap:16 }}>
                <Spinner/>
                <p style={{ color:'var(--muted)', fontSize:14 }}>Gemini AI is generating job listings…</p>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {jobs.length === 0 && <p style={{ color:'var(--muted)', textAlign:'center', padding:48 }}>No jobs generated yet. Click "Generate Jobs".</p>}
                {jobs.map((job, i) => <JobCard key={i} job={job}/>)}
              </div>
            )}
          </>
        )}

        {/* CHECK TAB */}
        {tab === 'check' && (
          <div style={{ maxWidth:700 }}>
            <div style={{ marginBottom:20 }}>
              <h2 style={{ fontWeight:700, fontSize:18, marginBottom:8 }}>Paste Any Job — Gemini AI Verdict</h2>
              <p style={{ color:'var(--muted)', fontSize:14 }}>Saw a suspicious job? Paste the details and get instant AI fake/real analysis.</p>
            </div>
            <form onSubmit={quickCheck} className="card-flat" style={{ padding:28 }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                {[{k:'title',l:'Job Title *',p:'e.g. Software Engineer'},{k:'company',l:'Company *',p:'e.g. ABC Corp'},{k:'location',l:'Location',p:'e.g. Bangalore / Remote'},{k:'salary',l:'Salary Offered',p:'e.g. ₹50,000/day ← suspicious!'}].map(({k,l,p}) => (
                  <label key={k} style={{ display:'flex', flexDirection:'column', gap:6 }}>
                    <span style={{ fontSize:12, fontWeight:600, color:'var(--muted)' }}>{l}</span>
                    <input style={inp} value={qForm[k]} onChange={sf(k)} placeholder={p}/>
                  </label>
                ))}
              </div>
              <label style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:16 }}>
                <span style={{ fontSize:12, fontWeight:600, color:'var(--muted)' }}>Job Description</span>
                <textarea style={{ ...inp, height:90, resize:'vertical' }} value={qForm.description} onChange={sf('description')} placeholder="Paste the full job description here…"/>
              </label>
              <label style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:16 }}>
                <span style={{ fontSize:12, fontWeight:600, color:'var(--muted)' }}>Requirements (one per line)</span>
                <textarea style={{ ...inp, height:70, resize:'vertical' }} value={qForm.requirements} onChange={sf('requirements')} placeholder={"3+ years experience\nPay ₹999 to register… ← red flag"}/>
              </label>
              <label style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:24 }}>
                <span style={{ fontSize:12, fontWeight:600, color:'var(--muted)' }}>Apply URL</span>
                <input style={inp} value={qForm.applyUrl} onChange={sf('applyUrl')} placeholder="https://…"/>
              </label>
              <button type="submit" className="btn btn-primary" disabled={qBusy} style={{ fontSize:15, padding:'12px 28px' }}>
                {qBusy ? <><Spinner size={16}/> Gemini is analyzing…</> : '🤖 Check with Gemini AI'}
              </button>
            </form>
            {qResult && (
              <div style={{ marginTop:20 }}>
                <h3 style={{ fontWeight:700, fontSize:16, marginBottom:12 }}>Gemini AI Result</h3>
                <AnalysisCard a={qResult}/>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
