import axios from 'axios'
import { TOKEN_KEY } from '../store/authStore'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const client = axios.create({ baseURL: BASE, timeout: 15000 })

// Attach Bearer token on every request
client.interceptors.request.use((cfg) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    cfg.headers = cfg.headers ?? {}
    cfg.headers['Authorization'] = `Bearer ${token}`
  }
  return cfg
})

// Auto-logout on 401
client.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err?.response?.data || err)
  }
)

export default client
