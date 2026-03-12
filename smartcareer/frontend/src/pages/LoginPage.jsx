import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'

export default function LoginPage() {
  const { login }             = useAuth()
  const navigate              = useNavigate()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally { setLoading(false) }
  }

  const googleLogin = () => {
    window.location.href = '/api/auth/google'
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 8 }}>Sign In</h1>
          <p style={{ color: 'var(--muted)', fontSize: 15 }}>Continue your career journey</p>
        </div>

        {/* Google login */}
        <button onClick={googleLogin} style={{
          width: '100%', padding: '12px 20px', borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-raised)', border: '1.5px solid var(--border)',
          color: 'var(--text)', fontSize: 15, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          cursor: 'pointer', transition: 'all var(--t)', marginBottom: 20,
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
        >
          <FcGoogle size={20} /> Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div className="divider" style={{ flex: 1, margin: 0 }} />
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>or email</span>
          <div className="divider" style={{ flex: 1, margin: 0 }} />
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { k: 'email',    t: 'email',    label: 'Email',    Icon: FiMail },
            { k: 'password', t: 'password', label: 'Password', Icon: FiLock },
          ].map(({ k, t, label, Icon }) => (
            <label key={k} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{label}</span>
              <div style={{ position: 'relative' }}>
                <Icon size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                <input className="input" type={t} required value={form[k]} onChange={set(k)} style={{ paddingLeft: 40 }} placeholder={`Enter ${label.toLowerCase()}`} />
              </div>
            </label>
          ))}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}>
            {loading ? 'Signing in…' : <><span>Sign In</span><FiArrowRight /></>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--muted)', fontSize: 14 }}>
          No account? <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create one</Link>
        </p>
      </div>
    </div>
  )
}
