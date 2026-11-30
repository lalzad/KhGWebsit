import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { login, logout, me, type AdminUser } from './api'
import { AuthContext, type AuthValue } from './AdminAuthContext'

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => { me().then(({ user: current }) => setUser(current)).catch(() => setUser(null)).finally(() => setLoading(false)) }, [])
  const value: AuthValue = {
    user, loading,
    signIn: async (email, password) => { const result = await login(email, password); setUser(result.user) },
    signOut: async () => { await logout(); setUser(null) },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
