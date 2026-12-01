import { normalizeLanguage } from '../utils/language'

const API = import.meta.env.VITE_API_URL || '/api'

function withLanguage<T extends Record<string, unknown>>(body: T): T {
  return 'language' in body ? { ...body, language: normalizeLanguage(body.language) } : body
}

export async function api<T>(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  let response: Response
  try {
    response = await fetch(`${API}${path}`, { ...options, headers, credentials: 'include' })
  } catch {
    throw new Error('Admin API unavailable. Start the backend with: cd backend && npm run dev')
  }
  if (!response.ok) throw new Error((await response.json().catch(() => null) as { error?: string } | null)?.error || 'Request failed')
  return response.status === 204 ? undefined as T : await response.json() as T
}

export const login = (email: string, password: string) => api<{ user: AdminUser }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
export const logout = () => api<void>('/auth/logout', { method: 'POST' })
export const me = () => api<{ user: AdminUser }>('/auth/me')
export const getModule = <T>(module: string) => api<T[]>(`/admin/modules/${module}`)
export async function saveModule<T>(module: string, body: Record<string, unknown>) {
  const payload = withLanguage(body)
  if (module === 'settings' && typeof payload.key === 'string') {
    const records = await api<Array<{ id: string; key: string }>>('/admin/modules/settings')
    const existing = records.find(record => record.key === payload.key)
    if (existing) return updateModule<T>('settings', existing.id, payload)
  }
  return api<T>(`/admin/modules/${module}`, { method: 'POST', body: JSON.stringify(payload) })
}
export const updateModule = <T>(module: string, id: string, body: Record<string, unknown>) => api<T>(`/admin/modules/${module}/${id}`, { method: 'PATCH', body: JSON.stringify(withLanguage(body)) })
export const removeModule = (module: string, id: string) => api<void>(`/admin/modules/${module}/${id}`, { method: 'DELETE' })
export const getUsers = () => api<AdminUserRecord[]>('/admin/admins')
export const createUser = (body: { email: string; password: string; role: AdminRole }) => api<AdminUserRecord>('/admin/admins', { method: 'POST', body: JSON.stringify(body) })
export const updateUser = (id: string, body: { role?: AdminRole; is_active?: boolean }) => api<AdminUserRecord>(`/admin/admins/${id}`, { method: 'PATCH', body: JSON.stringify(body) })
export const uploadFiles = (files: File[]) => { const body = new FormData(); files.forEach(file => body.append('files', file)); return api<{ files: string[] }>('/admin/upload', { method: 'POST', body }) }

export type AdminRole = 'Super Admin' | 'Admin' | 'Editor'
export type AdminUser = { id: string; email: string; role: AdminRole }
export type AdminUserRecord = AdminUser & { is_active: boolean; created_at: string }
export type AdminStats = { projects: number; news: number; gallery: number; services: number; donations: number; partners: number; jobs: number; applications: number; contacts: number; media: number }
