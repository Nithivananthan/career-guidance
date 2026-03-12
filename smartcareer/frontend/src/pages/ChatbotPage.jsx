import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { FiSend, FiUser, FiCpu } from 'react-icons/fi'
import Spinner from '../components/Spinner.jsx'

const SUGGESTIONS = [
  'What careers suit someone who loves coding?',
  'How do I become a Data Scientist in India?',
  'Best courses after 12th Science (PCM)?',
  'What is the salary of a Software Engineer in Bangalore?',
  'How to prepare for GATE exam?',
  'Top colleges for MBA in India?',
  'What skills do I need for UI/UX design?',
]

const fmt = (t) => t
  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.*?)\*/g,     '<em>$1</em>')
  .replace(/•/g,             '&bull;')
  .replace(/\n/g,            '<br/>')

export default function ChatbotPage() {
  const [msgs,  setMsgs]  = useState([{ role:'assistant', text:"Hi! I'm **CareerBot** 🤖 — powered by **Gemini AI**.\n\nI'm your expert career counselor for Indian students. Ask me anything about careers, courses, salaries, entrance exams, or skill development!" }])
  const [input, setInput] = useState('')
  const [busy,  setBusy]  = useState(false)
  const bottomRef         = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [msgs])

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || busy) return
    setInput('')
    const history = [...msgs, { role:'user', text:msg }]
    setMsgs(history)
    setBusy(true)
    try {
      const { data } = await axios.post('/api/chatbot/message', {
        message: msg,
        conversationHistory: msgs.slice(-8).map(m => ({ role:m.role, content:m.text })),
      })
      setMsgs([...history, { role:'assistant', text:data.reply }])
    } catch {
      setMsgs([...history, { role:'assistant', text:'Sorry, I had an error. Please try again!' }])
    } finally { setBusy(false) }
  }

  const onKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'calc(100vh - 64px)' }}>
      {/* Header */}
      <div style={{ padding:'14px 24px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', gap:14, background:'var(--bg-card)', flexShrink:0 }}>
        <div style={{ width:42, height:42, borderRadius:10, background:'rgba(245,197,66,0.12)', border:'1px solid rgba(245,197,66,0.2)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <FiCpu size={20} color="var(--accent)" />
        </div>
        <div>
          <div style={{ fontWeight:700, fontSize:15, fontFamily:"'Syne',sans-serif" }}>CareerBot AI</div>
          <div style={{ fontSize:12, color:'var(--green)', display:'flex', alignItems:'center', gap:5 }}>
            <span style={{ width:6, height:6, borderRadius:'50%', background:'var(--green)', display:'inline-block' }} />
            Powered by Gemini AI
          </div>
        </div>
        <span className="badge badge-accent" style={{ marginLeft:'auto' }}>India Career Expert</span>
      </div>

      {/* Suggestions */}
      {msgs.length === 1 && (
        <div style={{ padding:'12px 20px', borderBottom:'1px solid var(--border)', display:'flex', gap:8, flexWrap:'wrap', background:'var(--bg-card)', flexShrink:0 }}>
          {SUGGESTIONS.map((s,i) => (
            <button key={i} onClick={() => send(s)} style={{ padding:'6px 14px', borderRadius:999, border:'1px solid var(--border)', background:'var(--bg-raised)', color:'var(--muted)', fontSize:12, cursor:'pointer', transition:'all .15s', whiteSpace:'nowrap' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.color='var(--accent)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)' }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Messages */}
      <div style={{ flex:1, overflowY:'auto', padding:'24px 20px', display:'flex', flexDirection:'column', gap:16 }}>
        <div style={{ maxWidth:780, width:'100%', margin:'0 auto', display:'flex', flexDirection:'column', gap:16 }}>
          {msgs.map((m,i) => (
            <div key={i} style={{ display:'flex', gap:12, flexDirection:m.role==='user'?'row-reverse':'row', alignItems:'flex-start' }}>
              <div style={{ width:34, height:34, borderRadius:8, flexShrink:0, background:m.role==='user'?'var(--accent-2)':'rgba(245,197,66,0.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                {m.role === 'user' ? <FiUser size={15} color="#fff" /> : <FiCpu size={15} color="var(--accent)" />}
              </div>
              <div style={{ maxWidth:'80%', padding:'12px 18px', borderRadius:m.role==='user'?'16px 16px 4px 16px':'16px 16px 16px 4px', background:m.role==='user'?'var(--accent-2)':'var(--bg-card)', border:'1px solid var(--border)', fontSize:14, lineHeight:1.7, color:'var(--text)' }}
                dangerouslySetInnerHTML={{ __html: fmt(m.text) }} />
            </div>
          ))}
          {busy && (
            <div style={{ display:'flex', gap:12, alignItems:'flex-start' }}>
              <div style={{ width:34, height:34, borderRadius:8, background:'rgba(245,197,66,0.12)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <FiCpu size={15} color="var(--accent)" />
              </div>
              <div style={{ padding:'14px 18px', background:'var(--bg-card)', borderRadius:'16px 16px 16px 4px', border:'1px solid var(--border)', display:'flex', alignItems:'center', gap:6 }}>
                {[0,1,2].map(i => <div key={i} style={{ width:7, height:7, borderRadius:'50%', background:'var(--muted)', animation:`pulse 1.2s ease infinite ${i*0.2}s` }} />)}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div style={{ padding:'16px 24px', borderTop:'1px solid var(--border)', background:'var(--bg-card)', flexShrink:0 }}>
        <div style={{ maxWidth:780, margin:'0 auto', display:'flex', gap:10 }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKey}
            placeholder="Ask anything about careers, courses, salaries…  (Enter to send)"
            rows={1}
            style={{ flex:1, padding:'12px 16px', background:'var(--bg-raised)', border:'1.5px solid var(--border)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', resize:'none', fontFamily:'inherit', lineHeight:1.5 }}
          />
          <button onClick={() => send()} disabled={busy || !input.trim()} className="btn btn-primary" style={{ padding:'12px 20px', flexShrink:0 }}>
            {busy ? <Spinner size={18} /> : <FiSend size={18} />}
          </button>
        </div>
      </div>
    </div>
  )
}
