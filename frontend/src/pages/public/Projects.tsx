import { useState } from 'react'
import { Link } from 'react-router-dom'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { ActionLink, EmptyState, ErrorState, LoadingState, PageMeta, PublicHeading, PublicHero, RichText, projectSlug, translateValue, usePublishedData, type PublicProject } from './shared'

const fallbackImages = [images.road, images.building, images.bridge]

export default function Projects() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const { data, loading, error, retry } = usePublishedData<PublicProject[]>(`/api/projects?language=${language}`)
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const items = Array.isArray(data) ? data : []
  const categories = ['all', ...Array.from(new Set(items.map(item => item.category || '').filter(Boolean)))]
  const term = search.trim().toLocaleLowerCase()
  const filtered = items.filter(item => {
    const matchesCategory = category === 'all' || (item.category || '') === category
    const title = item.title || ''
    const text = `${title} ${item.description || ''} ${item.location || ''}`
    return matchesCategory && (!term || text.toLocaleLowerCase().includes(term))
  })

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={fa ? 'پروژه‌ها' : 'Projects'} description={fa ? 'پروژه‌های منتشرشده خراسانی گروپ در ساختمان‌سازی، راه‌ها و زیربناها.' : 'Published Khorasani Group projects across construction, roads, and infrastructure.'} />
      <PublicHero eyebrow={fa ? 'نمونه کارها' : 'Portfolio'} title={fa ? 'پروژه‌هایی با هدف روشن.' : 'Projects with a purpose.'} image={images.bridge} description={fa ? 'هر پروژه تعهدی به کیفیت، اثرگذاری و پیشرفت است.' : 'Every project is a promise to deliver quality, impact, and progress.'} />
      <section className="py-24">
        <Container>
          <PublicHeading eyebrow={fa ? 'پروژه‌های منتشرشده' : 'Published work'} title={fa ? 'کاری که مردم را به پیش میبرد.' : 'Work that moves people.'} text={fa ? 'پروژه‌های زیر از اطلاعات منتشرشده خراسانی گروپ گرفته شدهاند.' : 'The projects below come from published Khorasani Group records.'} />
          {loading ? <LoadingState label={fa ? 'در حال دریافت پروژهها...' : 'Loading projects...'} /> : error ? <ErrorState title={fa ? 'دریافت پروژهها ناموفق بود.' : 'Projects could not be loaded.'} text={fa ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.' : 'The server could not be reached. Please try again.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={retry} /> : items.length === 0 ? <EmptyState title={fa ? 'هنوز پروژهای منتشر نشده است.' : 'No projects published yet.'} text={fa ? 'هنگام انتشار پروژههای جدید، در اینجا نمایش داده میشوند.' : 'Published projects will appear here when available.'} href="/contact" linkLabel={fa ? 'تماس با ما' : 'Contact us'} /> : <>
            <div className="mb-10 flex flex-col gap-5 border-y border-slate-200 py-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2" role="group" aria-label={fa ? 'دستهبندی پروژهها' : 'Project categories'}>
                {categories.map(value => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)} className={`border px-4 py-2 text-xs font-bold transition ${category === value ? 'border-gold bg-gold text-white' : 'border-slate-200 text-slate-500 hover:border-gold hover:text-navy'}`}>{value === 'all' ? (fa ? 'همه' : 'All') : translateValue(value, language, ['دستهبندی نشده', 'Uncategorised'])}</button>)}
              </div>
              <label className="flex items-center gap-3 border-b border-slate-300 lg:w-72">
                <span className="text-xs font-bold text-slate-400">⌕</span>
                <input value={search} onChange={event => setSearch(event.target.value)} placeholder={fa ? 'جستجوی پروژهها...' : 'Search projects...'} className="w-full bg-transparent py-2 text-sm outline-none" />
              </label>
            </div>
            {filtered.length === 0 ? <EmptyState title={fa ? 'پروژهای یافت نشد.' : 'No projects found.'} text={fa ? 'فیلترها یا عبارت جستجو را تغییر دهید.' : 'Try changing the filters or search term.'} /> : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item, index) => {
                const slug = projectSlug(item)
                const progress = Math.max(0, Math.min(100, Number(item.progress) || 0))
                return <article className="flex h-full flex-col overflow-hidden border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl" key={item.id || slug}>
                  <Link className="relative block h-52 overflow-hidden" to={`/projects/${encodeURIComponent(slug)}`}>
                    <img className="h-full w-full object-cover transition duration-500 hover:scale-105" src={item.image_url || fallbackImages[index % fallbackImages.length]} alt={item.title} loading="lazy" />
                    <span className="absolute right-4 top-4 bg-navy/90 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white">{translateValue(item.status, language, [fa ? 'وضعیت نامشخص' : 'Status unknown', fa ? 'وضعیت نامشخص' : 'Status unknown'])}</span>
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                      <span>◉ {translateValue(item.category, language, ['', ''])}</span>
                      {item.location && <span>{item.location}</span>}
                    </div>
                    <h3 className="mt-3 font-display text-2xl text-navy">{item.title}</h3>
                    <RichText value={item.description} className="mt-2 text-sm" />
                    <div className="mt-5 h-1 bg-slate-200"><span className="block h-full bg-gold" style={{ width: `${progress}%` }} /></div>
                    <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">{progress}%</p>
                    <div className="mt-auto pt-5"><ActionLink href={`/projects/${encodeURIComponent(slug)}`}>{fa ? 'مشاهده پروژه' : 'View project'}</ActionLink></div>
                  </div>
                </article>
              })}
            </div>}
          </>}
        </Container>
      </section>
    </main>
  )
}
