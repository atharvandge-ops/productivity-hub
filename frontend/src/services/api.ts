import axios from 'axios'

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('productivity-hub-auth')
    if (token) {
      const parsed = JSON.parse(token)
      if (parsed.state?.token) {
        config.headers.Authorization = `Bearer ${parsed.state.token}`
      }
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data on 401
      localStorage.removeItem('productivity-hub-auth')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Types
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  error?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE'
  dueDate?: string
  completedAt?: string
  tags: string[]
  userId: string
  categoryId?: string
  category?: Category
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  favorite: boolean
  userId: string
  createdAt: string
  updatedAt: string
}

export interface Goal {
  id: string
  title: string
  description?: string
  target?: number
  current: number
  unit?: string
  deadline?: string
  completed: boolean
  completedAt?: string
  userId: string
  createdAt: string
  updatedAt: string
  progressPercentage?: number
}

export interface Category {
  id: string
  name: string
  color: string
  description?: string
  userId: string
  createdAt: string
  updatedAt: string
  _count?: {
    tasks: number
  }
}

export interface DashboardStats {
  tasks: {
    total: number
    completed: number
    pending: number
    overdue: number
    completionRate: number
  }
  notes: {
    total: number
    favorites: number
  }
  goals: {
    total: number
    completed: number
    inProgress: number
    completionRate: number
  }
  recentActivity: {
    tasksCompletedToday: number
    notesCreatedToday: number
    goalsUpdatedToday: number
  }
}

// Auth API
export const authApi = {
  login: (data: LoginData) => api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', data),
  register: (data: RegisterData) => api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', data),
  getProfile: () => api.get<ApiResponse<User>>('/auth/me'),
  updateProfile: (data: Partial<User>) => api.put<ApiResponse<User>>('/auth/profile', data),
  setAuthToken: (token: string | null) => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    } else {
      delete api.defaults.headers.common['Authorization']
    }
  },
}

// Tasks API
export const tasksApi = {
  getTasks: (params?: any) => api.get<ApiResponse<{ tasks: Task[]; pagination: any }>>('/tasks', { params }),
  getTask: (id: string) => api.get<ApiResponse<Task>>(`/tasks/${id}`),
  createTask: (data: Partial<Task>) => api.post<ApiResponse<Task>>('/tasks', data),
  updateTask: (id: string, data: Partial<Task>) => api.put<ApiResponse<Task>>(`/tasks/${id}`, data),
  deleteTask: (id: string) => api.delete<ApiResponse>(`/tasks/${id}`),
  toggleTask: (id: string) => api.patch<ApiResponse<Task>>(`/tasks/${id}/toggle`),
  deleteTasks: (taskIds: string[]) => api.delete<ApiResponse>('/tasks', { data: { taskIds } }),
}

// Notes API
export const notesApi = {
  getNotes: (params?: any) => api.get<ApiResponse<{ notes: Note[]; pagination: any }>>('/notes', { params }),
  getNote: (id: string) => api.get<ApiResponse<Note>>(`/notes/${id}`),
  createNote: (data: Partial<Note>) => api.post<ApiResponse<Note>>('/notes', data),
  updateNote: (id: string, data: Partial<Note>) => api.put<ApiResponse<Note>>(`/notes/${id}`, data),
  deleteNote: (id: string) => api.delete<ApiResponse>(`/notes/${id}`),
  toggleFavorite: (id: string) => api.patch<ApiResponse<Note>>(`/notes/${id}/favorite`),
  getTags: () => api.get<ApiResponse<string[]>>('/notes/tags'),
  deleteNotes: (noteIds: string[]) => api.delete<ApiResponse>('/notes', { data: { noteIds } }),
}

// Goals API
export const goalsApi = {
  getGoals: (params?: any) => api.get<ApiResponse<{ goals: Goal[]; pagination: any }>>('/goals', { params }),
  getGoal: (id: string) => api.get<ApiResponse<Goal>>(`/goals/${id}`),
  createGoal: (data: Partial<Goal>) => api.post<ApiResponse<Goal>>('/goals', data),
  updateGoal: (id: string, data: Partial<Goal>) => api.put<ApiResponse<Goal>>(`/goals/${id}`, data),
  deleteGoal: (id: string) => api.delete<ApiResponse>(`/goals/${id}`),
  updateProgress: (id: string, data: { increment?: number; current?: number }) => 
    api.patch<ApiResponse<Goal>>(`/goals/${id}/progress`, data),
  toggleGoal: (id: string) => api.patch<ApiResponse<Goal>>(`/goals/${id}/toggle`),
}

// Categories API
export const categoriesApi = {
  getCategories: () => api.get<ApiResponse<Category[]>>('/categories'),
  getCategory: (id: string) => api.get<ApiResponse<Category>>(`/categories/${id}`),
  createCategory: (data: Partial<Category>) => api.post<ApiResponse<Category>>('/categories', data),
  updateCategory: (id: string, data: Partial<Category>) => api.put<ApiResponse<Category>>(`/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete<ApiResponse>(`/categories/${id}`),
  forceDeleteCategory: (id: string) => api.delete<ApiResponse>(`/categories/${id}/force`),
  getCategoryStats: () => api.get<ApiResponse<any[]>>('/categories/stats'),
}

// Dashboard API
export const dashboardApi = {
  getStats: () => api.get<ApiResponse<DashboardStats>>('/dashboard/stats'),
  getActivity: (params?: any) => api.get<ApiResponse<any[]>>('/dashboard/activity', { params }),
  getProductivityTrends: (params?: any) => api.get<ApiResponse<any>>('/dashboard/productivity-trends', { params }),
  getUpcoming: (params?: any) => api.get<ApiResponse<any>>('/dashboard/upcoming', { params }),
}

export default api