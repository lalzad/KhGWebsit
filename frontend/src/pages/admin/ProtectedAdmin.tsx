import { Navigate } from 'react-router-dom'
import { useAdminAuth } from '../../admin/useAdminAuth'
import AdminDashboard from './AdminDashboard'

export default function ProtectedAdmin() { const { user, loading } = useAdminAuth(); if (loading) return <div className="grid min-h-screen place-items-center bg-slate-100">Checking access…</div>; return user ? <AdminDashboard /> : <Navigate to="/admin/login" replace /> }
