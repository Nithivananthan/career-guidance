import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiLock, FiArrowRight } from 'react-icons/fi'
import { FcGoogle } from 'react-icons/fc'

export default function RegisterPage() {
  const { register }          = useAuth()
  const navigate              = useNavigate()
  const [form, setForm]       = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('Account created! Welcome 🎉')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 8 }}>Create Account</h1>
          <p style={{ color: 'var(--muted)', fontSize: 15 }}>Start your career journey today</p>
        </div>

        <button onClick={() => window.location.href = '/api/auth/google'} style={{
          width: '100%', padding: '12px 20px', borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-raised)', border: '1.5px solid var(--border)',
          color: 'var(--text)', fontSize: 15, fontWeight: 600,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          cursor: 'pointer', marginBottom: 20,
        }}>
          <FcGoogle size={20} /> Continue with Google
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div className="divider" style={{ flex: 1, margin: 0 }} />
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>or email</span>
          <div className="divider" style={{ flex: 1, margin: 0 }} />
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { k:'name',     t:'text',     label:'Full Name',      Icon:FiUser },
            { k:'email',    t:'email',    label:'Email Address',  Icon:FiMail },
            { k:'password', t:'password', label:'Password',       Icon:FiLock },
          ].map(({ k, t, label, Icon }) => (
            <label key={k} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{label}</span>
              <div style={{ position: 'relative' }}>
                <Icon size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                <input className="input" type={t} required value={form[k]} onChange={set(k)} style={{ paddingLeft: 40 }} />
              </div>
            </label>
          ))}
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 4 }}>
            {loading ? 'Creating…' : <><span>Create Account</span><FiArrowRight /></>}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--muted)', fontSize: 14 }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
