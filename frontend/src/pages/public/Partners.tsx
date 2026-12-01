import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { EmptyState, ErrorState, LoadingState, PageMeta, PublicHeading, PublicHero, RichText, translateValue, usePublishedData, type Partner } from './shared'

export default function Partners() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const { data, loading, error, retry } = usePublishedData<Partner[]>(`/api/partners?language=${language}`)
  const items = Array.isArray(data) ? data : []

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={fa ? 'شرکای ما' : 'Partners'} description={fa ? 'شرکای منتشرشده خراسانی گروپ در پروژهها و برنامههای توسعهای.' : 'Published Khorasani Group partners across projects and development programs.'} />
      <PublicHero eyebrow={fa ? 'شرکای ما' : 'Our partners'} title={fa ? 'با هم نیرومندتریم.' : 'Stronger together.'} image={images.building} description={fa ? 'همکاریهای پایدار بر پایه شفافیت، توانایی و نتایج مشترک.' : 'Long-term relationships built on transparency, capability, and shared outcomes.'} />
      <section className="py-24">
        <Container>
          <PublicHeading eyebrow={fa ? 'اعتماد شرکا' : 'Trusted by many'} title={fa ? 'شرکای پیشرفت.' : 'Partners in progress.'} text={fa ? 'سازمانها و نهادهای زیر از سوابق منتشرشده خراسانی گروپ هستند.' : 'The organisations below come from published Khorasani Group records.'} centered />
          {loading ? <LoadingState label={fa ? 'در حال دریافت شرکا...' : 'Loading partners...'} /> : error ? <ErrorState title={fa ? 'دریافت شرکا ناموفق بود.' : 'Partners could not be loaded.'} text={fa ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.' : 'The server could not be reached. Please try again.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={retry} /> : items.length === 0 ? <EmptyState title={fa ? 'هنوز شریکی منتشر نشده است.' : 'No partners published yet.'} text={fa ? 'شرکای منتشرشده در اینجا نمایش داده میشوند.' : 'Published partners will appear here when available.'} href="/contact" linkLabel={fa ? 'تماس با ما' : 'Contact us'} /> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(item => <article className="flex h-full flex-col border border-slate-200 bg-white p-7 text-center transition hover:-translate-y-1 hover:shadow-lg" key={item.id}>
              <div className="mx-auto grid h-24 w-full max-w-[180px] place-items-center bg-mist px-4">
                {item.logo_url ? <img className="max-h-16 w-auto max-w-full object-contain" src={item.logo_url} alt={item.name} loading="lazy" /> : <span className="font-display text-3xl text-gold">{item.name.slice(0, 2).toUpperCase()}</span>}
              </div>
              <h3 className="mt-6 font-display text-xl text-navy">{item.name}</h3>
              <RichText value={item.description} className="mt-2 text-sm" />
              <span className="mt-3 text-[11px] font-bold uppercase tracking-wider text-gold">{translateValue(item.category, language, ['', ''])}</span>
              {item.website && /^https?:\/\//i.test(item.website) && <a className="mt-auto inline-block self-center border-b border-gold pb-1 pt-6 text-xs font-bold uppercase tracking-wider text-navy" href={item.website} target="_blank" rel="noreferrer">{fa ? 'وبسایت' : 'Website'} ↗</a>}
            </article>)}
          </div>}
        </Container>
      </section>
    </main>
  )
}
