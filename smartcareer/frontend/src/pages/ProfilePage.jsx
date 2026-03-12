import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const SKILLS = ['JavaScript','Python','React','Node.js','Java','C++','Data Analysis','Machine Learning','UI/UX Design','SQL','Communication','Leadership','Research']
const EDUCATION = ['10th','12th','Diploma','Undergraduate','Postgraduate']
const STREAMS   = ['Science (PCM)','Science (PCB)','Commerce','Arts','Computer Science','Engineering']

export default function ProfilePage() {
  const { user, updateProfile } = useAuth()
  const [saving, setSaving]     = useState(false)
  const [form, setForm]         = useState({
    name: user?.name || '',
    profile: {
      age:         user?.profile?.age || '',
      gender:      user?.profile?.gender || '',
      education:   user?.profile?.education || '',
      stream:      user?.profile?.stream || '',
      institution: user?.profile?.institution || '',
      cgpa:        user?.profile?.cgpa || '',
      skills:      user?.profile?.skills || [],
      location:    user?.profile?.location || '',
    },
  })

  const set   = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))
  const setP  = (k) => (e) => setForm(f => ({ ...f, profile: { ...f.profile, [k]: e.target.value } }))
  const toggleSkill = (s) => setForm(f => {
    const skills = f.profile.skills.includes(s)
      ? f.profile.skills.filter(x => x !== s)
      : [...f.profile.skills, s]
    return { ...f, profile: { ...f.profile, skills } }
  })

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try { await updateProfile(form); toast.success('Profile saved ✅') }
    catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  const inputStyle = { width: '100%', padding: '11px 14px', background: 'var(--bg-raised)', border: '1.5px solid var(--border)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', appearance: 'none' }
  const labelStyle = { display: 'flex', flexDirection: 'column', gap: 6 }
  const spanStyle  = { fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 700 }}>
        {/* Profile header */}
        <div className="card" style={{ padding: 32, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 16, background: 'rgba(245,197,66,0.12)', border: '2px solid rgba(245,197,66,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Syne', sans-serif", fontSize: 32, fontWeight: 800, color: 'var(--accent)', flexShrink: 0 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontWeight: 800, fontSize: 22, marginBottom: 4 }}>{user?.name}</h1>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{user?.email}</div>
            <span className="badge badge-purple" style={{ marginTop: 8, textTransform: 'capitalize' }}>{user?.role}</span>
          </div>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Personal Info */}
          <div className="card" style={{ padding: 28 }}>
            <h2 style={{ fontWeight: 700, fontSize: 17, marginBottom: 24 }}>Personal Information</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <label style={labelStyle}><span style={spanStyle}>Full Name</span>
                <input style={inputStyle} value={form.name} onChange={set('name')} placeholder="Your full name" />
              </label>
              <label style={labelStyle}><span style={spanStyle}>Age</span>
                <input style={inputStyle} type="number" value={form.profile.age} onChange={setP('age')} placeholder="Age" />
              </label>
              <label style={labelStyle}><span style={spanStyle}>Education</span>
                <select style={inputStyle} value={form.profile.education} onChange={setP('education')}>
                  <option value="">Select level</option>
                  {EDUCATION.map(e => <option key={e}>{e}</option>)}
                </select>
              </label>
              <label style={labelStyle}><span style={spanStyle}>Stream</span>
                <select style={inputStyle} value={form.profile.stream} onChange={setP('stream')}>
                  <option value="">Select stream</option>
                  {STREAMS.map(s => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label style={{ ...labelStyle, gridColumn: '1/-1' }}><span style={spanStyle}>Institution</span>
                <input style={inputStyle} value={form.profile.institution} onChange={setP('institution')} placeholder="College / School name" />
              </label>
              <label style={labelStyle}><span style={spanStyle}>CGPA / %</span>
                <input style={inputStyle} type="number" step="0.1" value={form.profile.cgpa} onChange={setP('cgpa')} placeholder="e.g. 8.5" />
              </label>
              <label style={labelStyle}><span style={spanStyle}>Location</span>
                <input style={inputStyle} value={form.profile.location} onChange={setP('location')} placeholder="City, State" />
              </label>
            </div>
          </div>

          {/* Skills */}
          <div className="card" style={{ padding: 28 }}>
            <h2 style={{ fontWeight: 700, fontSize: 17, marginBottom: 20 }}>Your Skills</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {SKILLS.map(s => {
                const active = form.profile.skills.includes(s)
                return (
                  <button key={s} type="button" onClick={() => toggleSkill(s)} style={{
                    padding: '8px 16px', borderRadius: 999,
                    border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                    background: active ? 'rgba(245,197,66,0.1)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-muted)',
                    fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                  }}>
                    {active ? '✓ ' : ''}{s}
                  </button>
                )
              })}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}
            style={{ justifyContent: 'center', padding: '13px', fontSize: 15 }}>
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  )
}
