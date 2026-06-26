import { create } from 'zustand'
import * as db from '../lib/db'

interface AuthState {
  user: db.UserProfile | null
  isLoading: boolean

  // Actions
  initialize: () => void
  signup: (email: string, password: string, role: 'pupil' | 'parent', name: string, grade?: string) => { success: boolean; error?: string }
  login: (email: string, password: string) => { success: boolean; error?: string }
  logout: () => void
  refreshUser: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,

  initialize: () => {
    const user = db.getCurrentUser()
    set({ user, isLoading: false })
  },

  signup: (email, password, role, name, grade) => {
    const result = db.signup(email, password, role, name, grade)
    if (result.success && result.user) {
      set({ user: result.user })
    }
    return { success: result.success, error: result.error }
  },

  login: (email, password) => {
    const result = db.login(email, password)
    if (result.success && result.user) {
      set({ user: result.user })
    }
    return { success: result.success, error: result.error }
  },

  logout: () => {
    db.logout()
    set({ user: null })
  },

  refreshUser: () => {
    const user = db.getCurrentUser()
    set({ user })
  },
}))
