import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'
const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)
  const applyToken = (t) => {
    if (t) { localStorage.setItem('sc_token', t); axios.defaults.headers.common['Authorization'] = `Bearer ${t}` }
    else   { localStorage.removeItem('sc_token'); delete axios.defaults.headers.common['Authorization'] }
  }
  useEffect(() => {
    const t = localStorage.getItem('sc_token')
    if (t) {
      applyToken(t)
      axios.get('/api/auth/me').then(r => setUser(r.data.user)).catch(() => applyToken(null)).finally(() => setLoading(false))
    } else { setLoading(false) }
  }, [])
  const login = async (email, password) => {
    const { data } = await axios.post('/api/auth/login', { email, password })
    applyToken(data.token); setUser(data.user); return data
  }
  const register = async (name, email, password) => {
    const { data } = await axios.post('/api/auth/register', { name, email, password })
    applyToken(data.token); setUser(data.user); return data
  }
  const loginWithToken = async (token) => {
    applyToken(token)
    const { data } = await axios.get('/api/auth/me')
    setUser(data.user)
  }
  const logout = () => { applyToken(null); setUser(null) }
  const updateProfile = async (payload) => {
    const { data } = await axios.put('/api/auth/profile', payload)
    setUser(data.user); return data
  }
  return <Ctx.Provider value={{ user, loading, login, register, loginWithToken, logout, updateProfile }}>{children}</Ctx.Provider>
}
