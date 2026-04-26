import axios from 'axios'
import { tokenStorage } from '../auth/tokenStorage'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.clearTokens()
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export interface AuthResponse {
  access_token: string
  refresh_token: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  username: string
  password: string
}

export interface AdminUser {
  id: string
  email: string
  username: string
  roles: string[]
  createdAt: string
  updatedAt: string
}

export interface AdminRole {
  id: string
  name: string
}

export interface CreateUserPayload {
  email: string
  username: string
  password: string
  roles: string[]
}

export interface CreateRolePayload {
  name: string
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse>('/auth/login', payload).then((r) => r.data),
  register: (payload: RegisterPayload) =>
    apiClient.post<AuthResponse>('/auth/register', payload).then((r) => r.data),
}

export const adminApi = {
  listUsers: () => apiClient.get<AdminUser[]>('/admin/users').then((r) => r.data),
  createUser: (payload: CreateUserPayload) =>
    apiClient.post<AdminUser>('/admin/users', payload).then((r) => r.data),
  assignRoles: (userId: string, roles: string[]) =>
    apiClient.patch<AdminUser>(`/admin/users/${userId}/roles`, { roles }).then((r) => r.data),
  deleteUser: (userId: string) => apiClient.delete<void>(`/admin/users/${userId}`).then((r) => r.data),
  listRoles: () => apiClient.get<AdminRole[]>('/admin/roles').then((r) => r.data),
  createRole: (payload: CreateRolePayload) =>
    apiClient.post<AdminRole>('/admin/roles', payload).then((r) => r.data),
}
