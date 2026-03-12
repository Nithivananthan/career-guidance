import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Navbar         from './components/Navbar.jsx'
import Spinner        from './components/Spinner.jsx'
import LandingPage    from './pages/LandingPage.jsx'
import LoginPage      from './pages/LoginPage.jsx'
import RegisterPage   from './pages/RegisterPage.jsx'
import OAuthCallback  from './pages/OAuthCallback.jsx'
import Dashboard      from './pages/Dashboard.jsx'
import CareersPage    from './pages/CareersPage.jsx'
import CareerDetail   from './pages/CareerDetail.jsx'
import AssessmentPage from './pages/AssessmentPage.jsx'
import RoadmapPage    from './pages/RoadmapPage.jsx'
import ChatbotPage    from './pages/ChatbotPage.jsx'
import ProfilePage    from './pages/ProfilePage.jsx'
import JobsPage       from './pages/JobsPage.jsx'
import AdminPage      from './pages/AdminPage.jsx'

function Guard({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner full />
  if (!user)   return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return children
}
function AppRoutes() {
  const { user } = useAuth()
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"               element={<LandingPage />} />
        <Route path="/login"          element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
        <Route path="/register"       element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />
        <Route path="/oauth-callback" element={<OAuthCallback />} />
        <Route path="/careers"        element={<CareersPage />} />
        <Route path="/careers/:title"    element={<CareerDetail />} />
        <Route path="/jobs"           element={<JobsPage />} />
        <Route path="/dashboard"      element={<Guard><Dashboard /></Guard>} />
        <Route path="/assessment"     element={<Guard><AssessmentPage /></Guard>} />
        <Route path="/roadmap"        element={<Guard><RoadmapPage /></Guard>} />
        <Route path="/chatbot"        element={<Guard><ChatbotPage /></Guard>} />
        <Route path="/profile"        element={<Guard><ProfilePage /></Guard>} />
        <Route path="/admin"          element={<Guard adminOnly><AdminPage /></Guard>} />
        <Route path="*"               element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ style: { background:'#10101a', color:'#e8e8f4', border:'1px solid rgba(255,255,255,0.07)', fontFamily:"'DM Sans',sans-serif" } }} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
