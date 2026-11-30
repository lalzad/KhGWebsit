import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../../admin/useAdminAuth'

export default function AdminLogin() {
  const { user, loading, signIn } = useAdminAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('lalzad.kh@gmail.com')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-950 text-white">در حال بررسی دسترسی…</div>
  if (user) return <Navigate to="/admin" replace />
  async function submit(event: FormEvent) { event.preventDefault(); setError(''); try { await signIn(email, password); navigate('/admin') } catch (err) { setError(err instanceof Error ? err.message : 'Unable to sign in') } }
  return <main className="grid min-h-screen place-items-center bg-[#0b1726] px-6 py-12"><section className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-8 shadow-2xl"><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.3em] text-green">خراسانی گروپ</p><h1 className="mt-3 font-display text-4xl text-slate-900">مدیریت سایت</h1><p className="mt-2 text-sm text-slate-500">ورود امن برای تیم مدیریت وب‌سایت.</p></div><form className="space-y-5" onSubmit={submit}><label className="block text-sm font-semibold text-slate-700">ایمیل<input className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-green" type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label><label className="block text-sm font-semibold text-slate-700">رمز عبور<input className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-green" type="password" value={password} onChange={event => setPassword(event.target.value)} required /></label>{error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button className="w-full rounded-lg bg-green px-5 py-3 font-bold text-white transition hover:bg-[#096b34]" type="submit">ورود امن</button></form></section></main>
}
