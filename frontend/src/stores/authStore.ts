import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  createdAt: string
}

interface AuthStore {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  
  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  initializeAuth: () => void
  updateProfile: (data: Partial<User>) => void
  clearError: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true })
          
          const response = await authApi.login({ email, password })
          
          if (response.data.success) {
            const { user, token } = response.data.data
            
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false
            })
            
            // Set default authorization header
            authApi.setAuthToken(token)
            
            toast.success('Welcome back!')
          }
        } catch (error: any) {
          set({ isLoading: false })
          
          const errorMessage = error.response?.data?.message || 'Login failed'
          toast.error(errorMessage)
          
          throw new Error(errorMessage)
        }
      },

      register: async (name: string, email: string, password: string) => {
        try {
          set({ isLoading: true })
          
          const response = await authApi.register({ name, email, password })
          
          if (response.data.success) {
            const { user, token } = response.data.data
            
            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false
            })
            
            // Set default authorization header
            authApi.setAuthToken(token)
            
            toast.success('Welcome to Productivity Hub!')
          }
        } catch (error: any) {
          set({ isLoading: false })
          
          const errorMessage = error.response?.data?.message || 'Registration failed'
          toast.error(errorMessage)
          
          throw new Error(errorMessage)
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        })
        
        // Clear authorization header
        authApi.setAuthToken(null)
        
        toast.success('Logged out successfully')
      },

      initializeAuth: () => {
        const { token } = get()
        
        if (token) {
          authApi.setAuthToken(token)
          set({ isAuthenticated: true })
        }
      },

      updateProfile: (data: Partial<User>) => {
        const { user } = get()
        
        if (user) {
          set({
            user: { ...user, ...data }
          })
        }
      },

      clearError: () => {
        // Clear any error states if needed
      }
    }),
    {
      name: 'productivity-hub-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
)