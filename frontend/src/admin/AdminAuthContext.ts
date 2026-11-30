import { createContext } from 'react'
import type { AdminUser } from './api'

export type AuthValue = { user: AdminUser | null; loading: boolean; signIn: (email: string, password: string) => Promise<void>; signOut: () => Promise<void> }
export const AuthContext = createContext<AuthValue | null>(null)
