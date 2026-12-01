import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Container } from '../components/UI'
import Navbar from '../components/Navbar'
import { useLanguage } from '../hooks/useLanguage'
import { contactText, mapsLink, telHref, useContactInformation, whatsappHref } from '../hooks/useContactSettings'
import { translate } from '../utils/i18n'
import { LANGUAGE_LABELS } from '../utils/language'
import defaultLogo from '../assets/khorasani-logo.jpg'

export function PageLayout() {
  return <PageShell />
}

function PageShell() {
  const { language } = useLanguage()
  const { contact } = useContactInformation()
  const phone = contact?.phone_1 || ''
  const email = contact?.email || ''
  return (
    <div className="min-h-screen bg-white text-ink">
      <div className="bg-green py-2 text-[10px] uppercase tracking-widest text-white/90">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{language === 'fa' ? 'همگام با جهان، در مسیر پیشرفت' : 'In step with the world, on the path to progress.'}</span>
            <span className="flex flex-wrap items-center gap-3">
              {phone && <a href={telHref(phone)} dir="ltr">{phone}</a>}
              {email && <a href={`mailto:${email}`} dir="ltr">{email}</a>}
              <span>{LANGUAGE_LABELS[language]} <i className="mx-2 text-gold">•</i> {LANGUAGE_LABELS[language === 'fa' ? 'en' : 'fa']}</span>
            </span>
          </div>
        </Container>
      </div>
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  )
}

function Footer() {
  const { language } = useLanguage()
  const { contact } = useContactInformation()
  const [subscribed, setSubscribed] = useState(false)
  const [logoUrl, setLogoUrl] = useState('')
  const fa = language === 'fa'

  useEffect(() => {
    fetch('/api/settings/public')
      .then(response => response.json())
      .then(records => {
        const brand = records.find((record: { key: string }) => record.key === 'brand')?.value
        if (brand?.logo_url) setLogoUrl(brand.logo_url)
      })
      .catch(() => undefined)
  }, [])

  const address = contactText(contact, 'address', language)
  const workingHours = contactText(contact, 'working_hours', language)
  const phone1 = contact?.phone_1 || ''
  const phone2 = contact?.phone_2 || ''
  const whatsapp = contact?.whatsapp || ''
  const email = contact?.email || ''
  const mapUrl = mapsLink(contact)

  return (
    <footer className="bg-[#081a30] py-16 text-slate-300">
      <Container>
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Link className="flex items-center gap-3 text-white" to="/">
              <span className="grid h-10 w-10 place-items-center bg-white p-1">
                <img className="h-full w-full object-contain" src={logoUrl || defaultLogo} alt="Khorasani Group" />
              </span>
              <span>
                <strong className="block text-sm tracking-wider">KHORASANI</strong>
                <small className="block text-[9px] tracking-[.3em] text-gold">GROUP</small>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-6">
              {fa ? 'ساختن افغانستانی نیرومندتر با کیفیت، صداقت و اثرگذاری پایدار.' : 'Building a stronger Afghanistan through quality, integrity, and lasting impact.'}
            </p>
          </div>
          <FooterColumn title={translate('Explore', language)}>
            <Link to="/about">{translate('About us', language)}</Link>
            <Link to="/services">{translate('Our services', language)}</Link>
            <Link to="/projects">{translate('Projects', language)}</Link>
            <Link to="/news">{translate('News', language)}</Link>
          </FooterColumn>
          <FooterColumn title={translate('Get in touch', language)}>
            {address && <span className="whitespace-pre-line">{address}</span>}
            {phone1 && <a href={telHref(phone1)} dir="ltr">{phone1}</a>}
            {phone2 && <a href={telHref(phone2)} dir="ltr">{phone2}</a>}
            {whatsapp && <a href={whatsappHref(whatsapp)} target="_blank" rel="noopener noreferrer" dir="ltr">{whatsapp}</a>}
            {email && <a href={`mailto:${email}`} dir="ltr">{email}</a>}
            {workingHours && <span className="whitespace-pre-line">{workingHours}</span>}
            {mapUrl && <a href={mapUrl} target="_blank" rel="noopener noreferrer">{fa ? 'نقشه ↗' : 'Map ↗'}</a>}
          </FooterColumn>
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-widest text-white">{translate('Stay informed', language)}</h3>
            {subscribed ? (
              <p className="text-sm">{fa ? 'در فهرست خبرنامه ثبت شدید. سپاسگزاریم.' : 'You’re on the list. Thank you.'}</p>
            ) : (
              <>
                <p className="text-sm">{fa ? 'خبرها و تازه‌های شرکت را دریافت کنید.' : 'Receive project news and company updates.'}</p>
                <form className="mt-4 flex border-b border-slate-600" onSubmit={event => { event.preventDefault(); setSubscribed(true) }}>
                  <input className="w-full bg-transparent py-3 text-sm outline-none" aria-label={translate('Email address', language)} placeholder={fa ? 'آدرس ایمیل شما' : 'Your email address'} type="email" required />
                  <button className="text-xl text-gold" aria-label="Subscribe">→</button>
                </form>
              </>
            )}
          </div>
        </div>
        <div className="mt-12 border-t border-slate-700 pt-5 text-xs text-slate-500">© 2024 Khorasani Group. All rights reserved.</div>
      </Container>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-5 text-xs font-bold uppercase tracking-widest text-white">{title}</h3>
      <div className="flex flex-col gap-3 text-sm leading-6">{children}</div>
    </div>
  )
}

export function ErrorPage() {
  const { language } = useLanguage()
  return (
    <main className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-[.2em] text-gold">404</span>
        <h1 className="mt-4 font-display text-6xl text-navy">{translate('Page not found.', language)}</h1>
        <p className="mx-auto mt-4 max-w-md text-slate-500">{translate('The page you’re looking for doesn’t exist or has moved.', language)}</p>
        <Link className="mt-8 inline-flex bg-gold px-5 py-4 text-xs font-bold uppercase tracking-wider text-white" to="/">{translate('Return home ↗', language)}</Link>
      </div>
    </main>
  )
}
