import { Link } from 'react-router-dom'
import { FiArrowRight, FiZap, FiMap, FiMessageCircle, FiBarChart2 } from 'react-icons/fi'

const features = [
  { icon: FiZap,           title: 'Smart Match',       desc: 'AI scoring maps your skills and interests to real career paths with match percentages.' },
  { icon: FiMap,           title: 'Your Roadmap',      desc: 'Step-by-step milestone plan with curated resources, certifications and projects.' },
  { icon: FiMessageCircle, title: 'CareerBot AI',      desc: '24/7 AI advisor trained on India\'s job market. Ask anything.' },
  { icon: FiBarChart2,     title: 'Skill Gap Report',  desc: 'See exactly what you\'re missing vs. what employers want — then fix it.' },
]

const stats = [
  { v: '50+',  l: 'Career Paths' },
  { v: '8',    l: 'Assessment Questions' },
  { v: 'AI',   l: 'Powered Chatbot' },
  { v: '100%', l: 'Free to Use' },
]

export default function LandingPage() {
  return (
    <main>
      {/* ── HERO ── */}
      <section style={{
        minHeight: 'calc(100vh - 64px)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '80px 24px 60px',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,106,255,0.18), transparent)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* grid texture */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 70% 60% at center, black 30%, transparent 100%)',
          opacity: 0.5,
        }} />

        <div className="fade-up" style={{ position: 'relative', zIndex: 1, maxWidth: 760 }}>
          <span className="badge badge-purple" style={{ marginBottom: 24, fontSize: 12 }}>
            Final Year Project — Career Guidance System
          </span>

          <h1 style={{ fontSize: 'clamp(2.8rem, 7vw, 5rem)', fontWeight: 800, lineHeight: 1.05, marginBottom: 24 }}>
            Find Your<br />
            <span style={{
              background: 'linear-gradient(135deg, var(--accent), #ff9d42)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>Perfect Career</span><br />
            with AI
          </h1>

          <p style={{ fontSize: 18, color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
            Take an 8-question assessment. Get AI-ranked career matches.
            Follow a personalised roadmap. Land your dream job.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary" style={{ fontSize: 16, padding: '13px 32px' }}>
              Start for Free <FiArrowRight />
            </Link>
            <Link to="/careers" className="btn btn-outline" style={{ fontSize: 16, padding: '13px 32px' }}>
              Explore Careers
            </Link>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 0, padding: '0',
        }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              padding: '32px 24px', textAlign: 'center',
              borderRight: i < stats.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 36, fontWeight: 800, color: 'var(--accent)' }}>{s.v}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: '96px 0' }}>
        <div className="container">
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontWeight: 800, textAlign: 'center', marginBottom: 64 }}>
            Everything you need to decide
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {features.map(({ icon: Icon, title, desc }, i) => (
              <div key={i} className="card" style={{ padding: 28 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10,
                  background: 'rgba(245,197,66,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                }}>
                  <Icon size={20} color="var(--accent)" />
                </div>
                <h3 style={{ fontWeight: 700, marginBottom: 10, fontSize: 17 }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '80px 24px', textAlign: 'center', borderTop: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 800, marginBottom: 16 }}>
          Ready to shape your future?
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 36, fontSize: 16 }}>
          Join students who found their career path in under 10 minutes.
        </p>
        <Link to="/register" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 40px' }}>
          Get Started — It's Free <FiArrowRight />
        </Link>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
        © 2025 CareerGuide · Built with React + Vite + Node.js · Final Year Project
      </footer>
    </main>
  )
}
