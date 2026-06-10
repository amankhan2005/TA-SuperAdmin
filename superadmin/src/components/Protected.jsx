import { Navigate } from 'react-router-dom'
import { useAuthStore, TOKEN_KEY } from '../store/authStore'

export default function Protected({ children }) {
  const storeToken = useAuthStore((s) => s.token)
  const lsToken    = localStorage.getItem(TOKEN_KEY)
  const token      = storeToken || lsToken

  if (!token) return <Navigate to="/login" replace />
  return children
}
