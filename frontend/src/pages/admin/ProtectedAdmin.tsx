import { Navigate } from 'react-router-dom'
import { useAdminAuth } from '../../admin/useAdminAuth'
import { useLanguage } from '../../hooks/useLanguage'
import AdminDashboard from './AdminDashboard'

export default function ProtectedAdmin() { const { user, loading } = useAdminAuth(); const { language } = useLanguage(); if (loading) return <div className="grid min-h-screen place-items-center bg-slate-100">{language === 'fa' ? 'در حال بررسی دسترسی…' : 'Checking access…'}</div>; return user ? <AdminDashboard /> : <Navigate to="/admin/login" replace /> }
