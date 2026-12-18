import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('crystal_access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use((response) => response, (error) => {
  if (error.response?.status === 401 && !String(error.config?.url).includes('/auth/login')) {
    localStorage.removeItem('crystal_access_token')
    window.dispatchEvent(new Event('crystal:session-expired'))
  }
  return Promise.reject(error)
})

export function apiMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { error?: { message?: string }; message?: string } | undefined
    return data?.error?.message || data?.message || (error.code === 'ERR_NETWORK' ? 'Could not reach the API. Check that the backend is running.' : fallback)
  }
  return fallback
}

export interface User { id: string; fullName: string; email: string; role: 'manager' | 'employee' }
export interface Employee { id: string; full_name: string; email: string; active: boolean }
export interface Review {
  id: string; employee_id: string; manager_id: string; review_month: string
  output_quality: number; reliability: number; teamwork: number; comment: string; created_at: string
  employee?: { full_name: string; email: string } | null
  manager?: { full_name: string } | null
}
export interface Envelope<T> { data: T }
