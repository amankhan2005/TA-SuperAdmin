import { create } from 'zustand'

// CRITICAL: Different key from School Admin ('ta_sa_token') to avoid token cross-contamination
// School Admin uses 'ta_sa_token', Super Admin uses 'ta_super_token'
export const TOKEN_KEY = 'ta_super_token'
export const USER_KEY  = 'ta_super_user'

export const useAuthStore = create((set) => ({
  token: localStorage.getItem(TOKEN_KEY) || null,
  user: (() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null') } catch { return null }
  })(),

  login: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token)
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
    set({ token, user })
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    set({ token: null, user: null })
  },
}))
