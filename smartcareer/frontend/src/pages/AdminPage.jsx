import { useState, useEffect } from 'react'
import axios from 'axios'
import { FiUsers, FiBriefcase } from 'react-icons/fi'

export default function AdminPage() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])

  useEffect(() => {
    axios.get('/api/admin/stats').then(r => setStats(r.data.stats)).catch(() => {})
    axios.get('/api/admin/users').then(r => setUsers(r.data.users || [])).catch(() => {})
  }, [])

  return (
    <div className="page">
      <div className="container">
        <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 36 }}>Admin Dashboard</h1>

        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 16, marginBottom: 40 }}>
            {[
              { icon: FiUsers,    label: 'Total Users',    val: stats.users,   color: '#7c6aff' },
              { icon: FiBriefcase,label: 'Career Listings', val: stats.careers, color: '#f5c542' },
            ].map(({ icon: Icon, label, val, color }) => (
              <div key={label} className="card" style={{ padding: 24, borderLeft: `3px solid ${color}` }}>
                <Icon size={20} color={color} style={{ marginBottom: 12 }} />
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800 }}>{val}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontWeight: 700, fontSize: 18, marginBottom: 20 }}>Registered Users</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Name','Email','Role','Education','Joined'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 600, fontSize: 14 }}>{u.name}</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: 13 }}>{u.email}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <span className={`badge ${u.role === 'admin' ? 'badge-accent' : 'badge-purple'}`}>{u.role}</span>
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: 13 }}>{u.profile?.education || '—'}</td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-muted)', fontSize: 13 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!users.length && <p style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No users yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
