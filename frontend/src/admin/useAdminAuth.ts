import { useContext } from 'react'
import { AuthContext } from './AdminAuthContext'

export function useAdminAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  return value
}
