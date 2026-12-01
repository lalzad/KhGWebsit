import { useState } from 'react'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { ActionLink, EmptyState, ErrorState, LoadingState, PageMeta, PublicHeading, PublicHero, RichText, translateValue, usePublishedData, type PublicService } from './shared'

const fallbackImages = [images.building, images.road, images.bridge, images.team]

export default function Services() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const { data, loading, error, retry } = usePublishedData<PublicService[]>(`/api/services?language=${language}`)
  const [category, setCategory] = useState('all')
  const items = Array.isArray(data) ? data : []
  const categories = ['all', ...Array.from(new Set(items.map(item => item.category || '').filter(Boolean)))]
  const filtered = category === 'all' ? items : items.filter(item => (item.category || '') === category)

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={fa ? 'خدمات' : 'Services'} description={fa ? 'خدمات منتشرشده خراسانی گروپ در ساختمانسازی، زیربنا و مهندسی.' : 'Published Khorasani Group services across construction, infrastructure, and engineering.'} />
      <PublicHero eyebrow={fa ? 'آنچه انجام میدهیم' : 'What we do'} title={fa ? 'تخصصی که نتیجه میآفریند.' : 'Expertise that delivers.'} image={images.road} description={fa ? 'از پیریزی تا تکمیل، خدمات یکپارچه ما ایدهها را به واقعیت تبدیل میکنند.' : 'From the ground up, our integrated services turn ambitious ideas into enduring realities.'} />
      <section className="py-24">
        <Container>
          <PublicHeading eyebrow={fa ? 'خدمات ما' : 'Our services'} title={fa ? 'یک تیم. اجرای کامل.' : 'One team. Complete delivery.'} text={fa ? 'تواناییهای چندرشتهای ما با هم کار میکنند تا پیچیدگی را کاهش و نتایج بهتر به دست آورند.' : 'Our multidisciplinary capabilities work together to reduce complexity and deliver better outcomes.'} />
          {loading ? <LoadingState label={fa ? 'در حال دریافت خدمات...' : 'Loading services...'} /> : error ? <ErrorState title={fa ? 'دریافت خدمات ناموفق بود.' : 'Services could not be loaded.'} text={fa ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.' : 'The server could not be reached. Please try again.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={retry} /> : items.length === 0 ? <EmptyState title={fa ? 'هنوز خدمتی منتشر نشده است.' : 'No services published yet.'} text={fa ? 'خدمات منتشرشده در اینجا نمایش داده میشوند.' : 'Published services will appear here when available.'} href="/contact" linkLabel={fa ? 'تماس با ما' : 'Contact us'} /> : <>
            {categories.length > 2 && <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label={fa ? 'دستهبندی خدمات' : 'Service categories'}>
              {categories.map(value => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)} className={`border px-4 py-2 text-xs font-bold transition ${category === value ? 'border-gold bg-gold text-white' : 'border-slate-200 text-slate-500 hover:border-gold hover:text-navy'}`}>{value === 'all' ? (fa ? 'همه' : 'All') : translateValue(value, language, ['', ''])}</button>)}
            </div>}
            <div className="grid gap-1 bg-slate-200 md:grid-cols-2 lg:grid-cols-4">
              {filtered.map((item, index) => <article className="group relative min-h-72 overflow-hidden bg-navy text-white" key={item.id}>
                <img className="absolute inset-0 h-full w-full object-cover opacity-25 transition duration-500 group-hover:scale-105 group-hover:opacity-40" src={item.image_url || fallbackImages[index % fallbackImages.length]} alt="" loading="lazy" />
                <div className="relative flex h-full min-h-72 flex-col justify-end p-7">
                  <span className="mb-auto text-3xl text-gold">{item.icon || '◆'}</span>
                  <h3 className="font-display text-2xl">{item.title}</h3>
                  <RichText value={item.description} className="mt-2 max-w-sm text-sm text-slate-200" />
                  <div className="mt-5"><ActionLink href={`/services/${encodeURIComponent(item.id)}`} light>{fa ? 'جزئیات بیشتر' : 'View details'}</ActionLink></div>
                </div>
              </article>)}
            </div>
            {filtered.length === 0 && <div className="mt-8"><EmptyState title={fa ? 'خدمتی یافت نشد.' : 'No services found.'} text={fa ? 'دستهبندی دیگری را انتخاب کنید.' : 'Choose another category.'} /></div>}
          </>}
        </Container>
      </section>
    </main>
  )
}
