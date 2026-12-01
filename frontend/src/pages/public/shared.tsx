import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Container } from '../../components/UI'
import { images } from '../../data/site'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useLanguage, type Language } from '../../hooks/useLanguage'
import { sanitizeHtml } from '../../utils/sanitizeHtml'
import { translate } from '../../utils/i18n'
import { getEmbedUrl } from '../../utils/videoEmbed'

export type PublicProject = {
  id: string
  slug?: string
  title: string
  description?: string
  location?: string
  category?: string
  status?: string
  progress?: number | string | null
  budget?: string | null
  start_date?: string | null
  completion_date?: string | null
  image_url?: string
  images?: unknown
  is_featured?: boolean
  language?: string
}

export type PublicService = {
  id: string
  title: string
  description?: string
  image_url?: string
  icon?: string
  category?: string
  is_featured?: boolean
  sort_order?: number
  language?: string
}

export type GalleryItem = {
  id: string
  title?: string
  description?: string
  album?: string
  category?: string
  image_url?: string
  media_type?: string
  is_featured?: boolean
  language?: string
}

export type MediaItem = {
  id: string
  title?: string
  description?: string
  category?: string
  url: string
  thumbnail_url?: string
  media_type?: string
  is_featured?: boolean
  language?: string
}

export type Partner = {
  id: string
  name: string
  description?: string
  logo_url?: string
  website?: string
  category?: string
  is_featured?: boolean
  language?: string
}

export type Job = {
  id: string
  title: string
  department?: string
  location?: string
  category?: string
  description?: string
  requirements?: string
  deadline?: string | null
  is_active?: boolean
  is_published?: boolean
  language?: string
}

export function usePublishedData<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    setLoading(true)
    setError(false)

    fetch(path, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`)
        return (await response.json()) as T
      })
      .then(value => {
        if (active) setData(value)
      })
      .catch((caught: unknown) => {
        if (!active || (caught as { name?: string })?.name === 'AbortError') return
        setData(null)
        setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [path, revision])

  return { data, loading, error, retry: () => setRevision(value => value + 1) }
}

export function PageMeta({ title, description }: { title: string; description: string }) {
  useDocumentMeta(title, description)
  return null
}

export function PublicHero({ eyebrow, title, image, description }: { eyebrow: string; title: string; image?: string; description?: string }) {
  const { language } = useLanguage()
  const dir = language === 'fa' ? 'rtl' : 'ltr'
  return (
    <section className="flex min-h-[340px] items-center bg-cover bg-center text-white" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,26,48,.94),rgba(8,26,48,.55)),url(${image || images.building})` }}>
      <Container className="py-20">
        <span dir={dir} className="text-[11px] font-bold uppercase tracking-[.18em] text-[#e5c477]">{eyebrow}</span>
        <h1 dir={dir} className="mt-5 max-w-4xl font-display text-5xl leading-none md:text-6xl">{title}</h1>
        {description && <p dir={dir} className="mt-5 max-w-2xl text-sm leading-7 text-slate-200">{description}</p>}
      </Container>
    </section>
  )
}

export function PublicHeading({ eyebrow, title, text, centered = false }: { eyebrow: string; title: string; text?: string; centered?: boolean }) {
  const { language } = useLanguage()
  const dir = language === 'fa' ? 'rtl' : 'ltr'
  return (
    <div dir={dir} className={`mb-10 max-w-2xl ${centered ? 'mx-auto text-center' : ''}`}>
      <span className="text-[11px] font-bold uppercase tracking-[.18em] text-gold">{eyebrow}</span>
      <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight text-navy md:text-5xl">{title}</h2>
      {text && <p className="mt-4 text-base leading-7 text-slate-500">{text}</p>}
    </div>
  )
}

export function LoadingState({ label }: { label: string }) {
  return (
    <Container className="py-24">
      <div className="h-fit border-t-2 border-gold bg-mist p-8 text-sm text-slate-500" role="status">
        <span className="text-[11px] font-bold uppercase tracking-[.18em] text-gold">●</span>
        <p className="mt-4">{label}</p>
      </div>
    </Container>
  )
}

export function ErrorState({ title, text, retryLabel, onRetry }: { title: string; text: string; retryLabel?: string; onRetry?: () => void }) {
  return (
    <Container className="py-24">
      <div className="h-fit border-t-2 border-gold bg-mist p-8" role="alert">
        <span className="text-[11px] font-bold uppercase tracking-[.18em] text-gold">!</span>
        <h2 className="mt-4 font-display text-3xl text-navy">{title}</h2>
        <p className="mt-3 text-sm leading-7 text-slate-500">{text}</p>
        {onRetry && retryLabel && <button className="mt-6 border-b border-gold pb-1 text-xs font-bold uppercase tracking-wider text-navy" type="button" onClick={onRetry}>{retryLabel} ↻</button>}
      </div>
    </Container>
  )
}

export function EmptyState({ title, text, href, linkLabel }: { title: string; text: string; href?: string; linkLabel?: string }) {
  return (
    <div className="border border-dashed border-slate-300 bg-white p-10 text-center">
      <span className="text-3xl text-gold">◇</span>
      <h3 className="mt-4 font-display text-2xl text-navy">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">{text}</p>
      {href && linkLabel && <Link className="mt-6 inline-block border-b border-gold pb-1 text-xs font-bold uppercase tracking-wider text-navy" to={href}>{linkLabel} ↗</Link>}
    </div>
  )
}

export function ActionLink({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  return <Link className={`inline-flex items-center gap-2 border-b pb-1 text-xs font-bold uppercase tracking-wider transition ${light ? 'border-white/60 text-white hover:border-gold hover:text-gold' : 'border-gold text-navy hover:text-gold'}`} to={href}>{children} <span aria-hidden>↗</span></Link>
}

export function RichText({ value, className = '' }: { value?: string; className?: string }) {
  const { language } = useLanguage()
  const source = (value || '').trim()
  if (!source) return <p className={`leading-7 text-slate-500 ${className}`}>{language === 'fa' ? 'جزئیاتی موجود نیست.' : 'No details available.'}</p>
  if (/<[a-z][\s\S]*>/i.test(source)) return <div className={`news-content ${className}`} dir={language === 'fa' ? 'rtl' : 'ltr'} dangerouslySetInnerHTML={{ __html: sanitizeHtml(source) }} />
  return <p dir={language === 'fa' ? 'rtl' : 'ltr'} className={`leading-7 text-slate-500 ${className}`}>{source}</p>
}

export function formatDate(value: string | null | undefined, language: Language) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-GB', { dateStyle: 'long' }).format(date)
}

export function directionOf(value: string | undefined, language: Language) {
  return (value === 'fa' || value === 'en' ? value : language) === 'fa' ? 'rtl' : 'ltr'
}

export function translateValue(value: string | null | undefined, language: Language, fallback: [string, string]) {
  const text = value ? translate(value, language) : ''
  return text || (language === 'fa' ? fallback[0] : fallback[1])
}

export function projectSlug(item: PublicProject) {
  if (item.slug) return item.slug
  const fromTitle = String(item.title || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return fromTitle || String(item.id || '')
}

export function normalizeImages(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((entry): entry is string => typeof entry === 'string' && /^(https?:\/\/|\/uploads\/|data:image\/)/i.test(entry.trim()))
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed: unknown = JSON.parse(value)
      if (Array.isArray(parsed)) return normalizeImages(parsed)
    } catch {
      return /^(https?:\/\/|\/uploads\/|data:image\/)/i.test(value.trim()) ? [value.trim()] : []
    }
  }
  return []
}

export function MediaEmbed({ item, className = 'h-64 w-full' }: { item: Pick<MediaItem, 'url' | 'thumbnail_url' | 'media_type' | 'title'>; className?: string }) {
  const url = (item.url || '').trim()
  const embedUrl = getEmbedUrl(url)
  const title = item.title || (item.media_type === 'video' ? 'Video' : 'Media')
  const isDirectVideo = /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url)
  const isImageUrl = /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(url) || /^\/uploads\//i.test(url)

  if (embedUrl) return <iframe className={className} src={embedUrl} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="no-referrer" />

  if (isDirectVideo) return <video className={className} src={url} poster={item.thumbnail_url || undefined} controls playsInline preload="metadata" />

  if (isImageUrl) return <img className={`${className} object-cover`} src={item.thumbnail_url || url} alt={title} loading="lazy" />

  if (item.media_type === 'video' && /^https?:\/\//i.test(url)) return <iframe className={className} src={url} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy" referrerPolicy="no-referrer" />

  if (/^(https?:\/\/|\/uploads\/)/i.test(url)) return <img className={`${className} object-cover`} src={item.thumbnail_url || url} alt={title} loading="lazy" />

  return <div className={`${className} grid place-items-center bg-mist text-xs text-slate-500`}>{title}</div>
}

export function mediaKindLabel(item: MediaItem, language: Language) {
  const kind = (item.media_type || '').toLowerCase()
  if (kind === 'video') return language === 'fa' ? 'ویدیو' : 'Video'
  if (kind === 'audio') return language === 'fa' ? 'صوت' : 'Audio'
  if (getEmbedUrl(item.url) || /\.(mp4|webm|ogg|mov)(\?|$)/i.test(item.url)) return language === 'fa' ? 'ویدیو' : 'Video'
  return language === 'fa' ? 'تصویر' : 'Image'
}
