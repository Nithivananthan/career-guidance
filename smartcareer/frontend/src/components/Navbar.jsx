import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { FiLogOut, FiUser } from 'react-icons/fi'

export default function Navbar() {
  const { user, logout } = useAuth()
  const loc = useLocation()
  const nav = useNavigate()
  const active = (p) => loc.pathname.startsWith(p)

  const links = user ? [
    { to:'/dashboard',  label:'Dashboard' },
    { to:'/careers',    label:'Careers' },
    { to:'/jobs',       label:'🔍 Jobs' },
    { to:'/assessment', label:'Assessment' },
    { to:'/roadmap',    label:'Roadmap' },
    { to:'/chatbot',    label:'CareerBot' },
    ...(user.role === 'admin' ? [{ to:'/admin', label:'Admin' }] : []),
  ] : [
    { to:'/careers', label:'Careers' },
    { to:'/jobs',    label:'Jobs' },
  ]

  return (
    <nav style={{ position:'sticky', top:0, zIndex:200, height:64, background:'rgba(8,8,14,0.9)', backdropFilter:'blur(18px)', borderBottom:'1px solid var(--border)' }}>
      <div className="container" style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
        <Link to="/" style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
          <div style={{ width:32, height:32, background:'var(--accent)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Syne',sans-serif", fontWeight:900, fontSize:16, color:'#08080e' }}>S</div>
          <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:16 }}>Career<span style={{ color:'var(--accent)' }}>Guidance</span></span>
        </Link>

        <div style={{ display:'flex', alignItems:'center', gap:2, overflowX:'auto', flex:1, justifyContent:'center' }}>
          {links.map(l => (
            <Link key={l.to} to={l.to} style={{ padding:'7px 12px', borderRadius:8, fontSize:13, fontWeight:500, whiteSpace:'nowrap', color:active(l.to) ? 'var(--accent)' : 'var(--muted)', background:active(l.to) ? 'rgba(245,197,66,0.08)' : 'transparent', transition:'all .15s' }}>
              {l.label}
            </Link>
          ))}
        </div>

        <div style={{ display:'flex', gap:6, flexShrink:0 }}>
          {user ? (
            <>
              <Link to="/profile" className="btn btn-ghost" style={{ padding:'7px 11px' }}><FiUser size={15} /></Link>
              <button onClick={() => { logout(); nav('/') }} className="btn btn-outline" style={{ padding:'7px 14px', fontSize:13 }}>
                <FiLogOut size={13} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="btn btn-ghost"   style={{ fontSize:13 }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ fontSize:13 }}>Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
