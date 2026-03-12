// Spinner.jsx
export default function Spinner({ full = false, size = 36 }) {
  const el = <div style={{ width:size, height:size, border:'3px solid rgba(255,255,255,0.07)', borderTopColor:'var(--accent)', borderRadius:'50%', animation:'spin .75s linear infinite' }} />
  if (full) return <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>{el}</div>
  return el
}
