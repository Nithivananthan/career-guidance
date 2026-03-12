import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import toast from 'react-hot-toast'
import Spinner from '../components/Spinner.jsx'

export default function OAuthCallback() {
  const [params]          = useSearchParams()
  const { loginWithToken } = useAuth()
  const navigate           = useNavigate()

  useEffect(() => {
    const token = params.get('token')
    const error = params.get('error')

    if (error) {
      toast.error('Google login failed. Please try again.')
      navigate('/login')
      return
    }

    if (token) {
      loginWithToken(token)
        .then(() => { toast.success('Signed in with Google! 🎉'); navigate('/dashboard') })
        .catch(() => { toast.error('Login failed'); navigate('/login') })
    } else {
      navigate('/login')
    }
  }, [])

  return <Spinner full />
}
