import { useParams } from 'react-router-dom'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { ActionLink, EmptyState, ErrorState, LoadingState, PageMeta, PublicHeading, PublicHero, RichText, directionOf, formatDate, normalizeImages, translateValue, usePublishedData, type PublicProject } from './shared'

export default function ProjectDetail() {
  const { slug = '' } = useParams()
  const { language } = useLanguage()
  const fa = language === 'fa'
  const { data: item, loading, error, retry } = usePublishedData<PublicProject>(`/api/projects/${encodeURIComponent(slug)}?language=${language}`)
  const gallery = normalizeImages(item?.images)
  const title = item?.title || (fa ? 'پروژه' : 'Project')

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={title} description={item?.description || (fa ? 'جزئیات پروژه منتشرشده خراسانی گروپ.' : 'Published Khorasani Group project details.')} />
      <PublicHero eyebrow={fa ? 'جزئیات پروژه' : 'Project details'} title={title} image={item?.image_url || images.building} description={item?.location || ''} />
      <section className="py-20">
        <Container>
          {loading ? <LoadingState label={fa ? 'در حال دریافت جزئیات پروژه...' : 'Loading project details...'} /> : error ? <ErrorState title={fa ? 'دریافت پروژه ناموفق بود.' : 'The project could not be loaded.'} text={fa ? 'سرور در دسترس نیست یا پروژه منتشر نشده است.' : 'The server is unavailable or the project is not published.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={retry} /> : !item ? <EmptyState title={fa ? 'پروژه پیدا نشد.' : 'Project not found.'} text={fa ? 'این پروژه وجود ندارد یا منتشر نشده است.' : 'This project does not exist or has not been published.'} href="/projects" linkLabel={fa ? 'همه پروژهها' : 'All projects'} /> : <>
            <div className="grid gap-12 md:grid-cols-[240px_1fr]">
              <aside className="h-fit border-t-2 border-gold bg-mist p-6">
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold">{translateValue(item.status, language, [fa ? 'وضعیت نامشخص' : 'Status unknown', fa ? 'وضعیت نامشخص' : 'Status unknown'])}</span>
                <p className="mt-4 text-sm font-bold text-navy">{translateValue(item.category, language, ['', ''])}</p>
                {item.location && <p className="mt-2 text-xs leading-6 text-slate-500">{item.location}</p>}
                {item.start_date && <p className="mt-2 text-xs leading-6 text-slate-500">{fa ? 'آغاز' : 'Start'}: {formatDate(item.start_date, language)}</p>}
                {item.completion_date && <p className="mt-2 text-xs leading-6 text-slate-500">{fa ? 'تکمیل' : 'Completion'}: {formatDate(item.completion_date, language)}</p>}
                <div className="mt-6 text-xs text-slate-500">
                  <span className="font-bold text-navy">{fa ? 'پیشرفت' : 'Progress'}: {Math.max(0, Math.min(100, Number(item.progress) || 0))}%</span>
                  <span className="mt-2 block h-1 bg-slate-200"><span className="block h-full bg-gold" style={{ width: `${Math.max(0, Math.min(100, Number(item.progress) || 0))}%` }} /></span>
                </div>
                <div className="mt-6"><ActionLink href="/projects">{fa ? 'همه پروژهها' : 'All projects'}</ActionLink></div>
              </aside>
              <article dir={directionOf(item.language, language)}>
                <PublicHeading eyebrow={fa ? 'نمونه کارها' : 'Portfolio'} title={item.title} text={item.description ? '' : (fa ? 'توضیحی برای این پروژه ثبت نشده است.' : 'No description has been added for this project.')} />
                <RichText value={item.description} className="text-base" />
                {item.image_url && <img className="mt-8 h-[320px] w-full object-cover md:h-[460px]" src={item.image_url} alt={item.title} />}
                {item.budget && <p className="mt-6 text-sm text-slate-500">{fa ? 'بودجه' : 'Budget'}: {item.budget}</p>}
                {gallery.length > 0 && <div className="mt-12">
                  <h2 className="font-display text-3xl text-navy">{fa ? 'تصاویر پروژه' : 'Project images'}</h2>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{gallery.map((source, index) => <img className="h-48 w-full object-cover" src={source} alt={`${item.title} ${index + 1}`} key={`${source}-${index}`} loading="lazy" />)}</div>
                </div>}
              </article>
            </div>
          </>}
        </Container>
      </section>
    </main>
  )
}
