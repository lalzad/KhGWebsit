import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { ActionLink, EmptyState, ErrorState, LoadingState, PageMeta, PublicHeading, PublicHero, RichText, directionOf, translateValue, usePublishedData, type PublicService } from './shared'

export default function ServiceDetail() {
  const { id = '' } = useParams()
  const { language } = useLanguage()
  const fa = language === 'fa'
  const detail = usePublishedData<PublicService>(`/api/services/${encodeURIComponent(id)}?language=${language}`)
  const related = usePublishedData<PublicService[]>(`/api/services?language=${language}`)
  const item = detail.data
  const title = item?.title || (fa ? 'خدمت' : 'Service')
  const others = (Array.isArray(related.data) ? related.data : []).filter(entry => entry.id !== id).slice(0, 4)

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={title} description={item?.description || (fa ? 'جزئیات خدمت منتشرشده خراسانی گروپ.' : 'Published Khorasani Group service details.')} />
      <PublicHero eyebrow={fa ? 'خدمات ما' : 'Our services'} title={title} image={item?.image_url || images.building} description={translateValue(item?.category, language, ['', ''])} />
      <section className="py-20">
        <Container>
          {detail.loading ? <LoadingState label={fa ? 'در حال دریافت جزئیات خدمت...' : 'Loading service details...'} /> : detail.error ? <ErrorState title={fa ? 'دریافت خدمت ناموفق بود.' : 'The service could not be loaded.'} text={fa ? 'سرور در دسترس نیست یا خدمت منتشر نشده است.' : 'The server is unavailable or the service is not published.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={detail.retry} /> : !item ? <EmptyState title={fa ? 'خدمت پیدا نشد.' : 'Service not found.'} text={fa ? 'این خدمت وجود ندارد یا منتشر نشده است.' : 'This service does not exist or has not been published.'} href="/services" linkLabel={fa ? 'همه خدمات' : 'All services'} /> : <>
            <div className="grid gap-12 md:grid-cols-[220px_1fr]">
              <aside className="h-fit border-t-2 border-gold bg-mist p-6">
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold">{fa ? 'خدمت' : 'Service'}</span>
                <p className="mt-4 text-sm font-bold text-navy">{translateValue(item.category, language, [fa ? 'عمومی' : 'General', fa ? 'عمومی' : 'General'])}</p>
                {item.icon && <p className="mt-2 text-3xl text-gold">{item.icon}</p>}
                <div className="mt-6"><ActionLink href="/services">{fa ? 'همه خدمات' : 'All services'}</ActionLink></div>
              </aside>
              <article dir={directionOf(item.language, language)}>
                <PublicHeading eyebrow={fa ? 'توانایی ما' : 'Our capability'} title={item.title} />
                <RichText value={item.description} className="text-lg" />
                {item.image_url && <img className="mt-10 h-[320px] w-full object-cover md:h-[460px]" src={item.image_url} alt={item.title} />}
              </article>
            </div>
            {!related.loading && !related.error && others.length > 0 && <div className="mt-20 border-t border-slate-200 pt-12">
              <PublicHeading eyebrow={fa ? 'بیشتر از ما' : 'More from us'} title={fa ? 'خدمات مرتبط' : 'Related services'} />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">{others.map((entry, index) => <Link className="group border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg" key={entry.id} to={`/services/${encodeURIComponent(entry.id)}`}>
                <img className="h-32 w-full object-cover" src={entry.image_url || [images.building, images.road, images.bridge, images.team][index % 4]} alt="" loading="lazy" />
                <h3 className="mt-4 font-display text-xl text-navy">{entry.title}</h3>
                <span className="mt-3 inline-block border-b border-gold pb-1 text-[11px] font-bold uppercase tracking-wider text-navy">{fa ? 'جزئیات' : 'Details'} ↗</span>
              </Link>)}</div>
            </div>}
          </>}
        </Container>
      </section>
    </main>
  )
}
