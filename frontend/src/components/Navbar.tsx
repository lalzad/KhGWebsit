import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { navigationLinks } from '../utils/navigation'
import logo from '../assets/khorasani-logo.jpg'
import { useLanguage } from '../hooks/useLanguage'
import { LANGUAGE_ENGLISH_NAMES, LANGUAGE_LABELS } from '../utils/language'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')
  const { language, setLanguage } = useLanguage()
  useEffect(() => { fetch('/api/settings/public').then(response => response.json()).then(records => { const brand = records.find((record: { key: string }) => record.key === 'brand')?.value; if (brand?.logo_url) setLogoUrl(brand.logo_url) }).catch(() => undefined) }, [])

  const labels: Record<string, string> = language === 'fa'
    ? { Home: 'خانه', 'About Us': 'درباره ما', Services: 'خدمات', Projects: 'پروژه‌ها', News: 'اخبار', Gallery: 'گالری', 'Apartment Sales': 'فروشات', Charity: 'خیریه', 'Contact Us': 'تماس با ما' }
    : {}

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto w-[min(1180px,calc(100%-40px))]">
        <div className="flex min-h-[82px] items-center justify-between">
          <Link className="group flex items-center" to="/" onClick={() => setOpen(false)} aria-label="Khorasani Group home">
            <img className="h-14 w-auto max-w-[220px] object-contain mix-blend-multiply transition duration-300 group-hover:opacity-80 sm:h-16" src={logoUrl || logo} alt="Khorasani Group" />
          </Link>

          <button
            className="relative z-50 grid h-11 w-11 place-items-center border border-slate-200 text-2xl text-navy transition hover:border-gold hover:text-gold md:hidden"
            aria-expanded={open}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen(!open)}
          >
            {open ? '×' : '☰'}
          </button>

          <nav
            className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-[82px] flex-col gap-1 border-t border-slate-100 bg-white p-5 shadow-xl md:static md:flex md:flex-row md:items-center md:gap-6 md:border-0 md:p-0 md:shadow-none`}
            aria-label="Main navigation"
          >
            {navigationLinks.map(([label, path]) => (
              <NavLink
                className={({ isActive }) => `group relative px-1 py-3 text-[12px] font-bold uppercase tracking-[.08em] transition ${isActive ? 'text-gold' : 'text-slate-600 hover:text-navy'}`}
                key={path}
                to={path}
                end={path === '/'}
                onClick={() => setOpen(false)}
              >
                {({ isActive }) => <>{labels[label] ?? label}<span className={`absolute bottom-1 left-1/2 h-0.5 -translate-x-1/2 bg-gold transition-all duration-300 ${isActive ? 'w-5' : 'w-0 group-hover:w-5'}`} /></>}
              </NavLink>
            ))}
            <button className="mt-3 border-l border-slate-200 px-4 py-3 text-xs font-bold uppercase tracking-wider text-green transition hover:text-gold md:mt-0" onClick={() => setLanguage(language === 'fa' ? 'en' : 'fa')} aria-label={`Switch to ${LANGUAGE_ENGLISH_NAMES[language === 'fa' ? 'en' : 'fa']}`}>{LANGUAGE_LABELS[language === 'fa' ? 'en' : 'fa']}</button>
          </nav>
        </div>
      </div>
    </header>
  )
}
