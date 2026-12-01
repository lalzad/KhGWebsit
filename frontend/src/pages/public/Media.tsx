import { useState } from 'react'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { EmptyState, ErrorState, LoadingState, MediaEmbed, PageMeta, PublicHeading, PublicHero, mediaKindLabel, translateValue, usePublishedData, type MediaItem } from './shared'

export default function Media() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const { data, loading, error, retry } = usePublishedData<MediaItem[]>(`/api/media?language=${language}`)
  const [filter, setFilter] = useState('all')
  const items = Array.isArray(data) ? data : []
  const categories = ['all', ...Array.from(new Set(items.map(item => item.category || '').filter(Boolean)))]
  const visible = filter === 'all' ? items : items.filter(item => (item.category || '') === filter)

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={fa ? 'مرکز رسانه' : 'Media library'} description={fa ? 'ویدیوها و رسانههای منتشرشده خراسانی گروپ.' : 'Published videos and media from Khorasani Group.'} />
      <PublicHero eyebrow={fa ? 'رسانهها' : 'Media'} title={fa ? 'داستانها را ببینید.' : 'See the stories unfold.'} image={images.machinery} description={fa ? 'ویدیوها، تصاویر و رسانههای منتشرشده در یکجا.' : 'Published videos, images, and media in one place.'} />
      <section className="py-24">
        <Container>
          <PublicHeading eyebrow={fa ? 'کتابخانه رسانه' : 'Media library'} title={fa ? 'رویدادها و فعالیتها در تصویر.' : 'Events and activities on film.'} text={fa ? 'ویدیوهای یوتیوب، ویمیو و رسانههای خارجی از منابع منتشرشده نمایش داده میشوند.' : 'YouTube, Vimeo, and external video embeds from published records.'} />
          {loading ? <LoadingState label={fa ? 'در حال دریافت رسانهها...' : 'Loading media...'} /> : error ? <ErrorState title={fa ? 'دریافت رسانهها ناموفق بود.' : 'The media library could not be loaded.'} text={fa ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.' : 'The server could not be reached. Please try again.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={retry} /> : items.length === 0 ? <EmptyState title={fa ? 'رسانهای منتشر نشده است.' : 'No media published yet.'} text={fa ? 'رسانههای منتشرشده در اینجا نمایش داده میشوند.' : 'Published media will appear here when available.'} href="/gallery" linkLabel={fa ? 'گالری' : 'Gallery'} /> : <>
            {categories.length > 2 && <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label={fa ? 'دستهبندی رسانهها' : 'Media categories'}>
              {categories.map(value => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`border px-4 py-2 text-xs font-bold transition ${filter === value ? 'border-gold bg-gold text-white' : 'border-slate-200 text-slate-500 hover:border-gold hover:text-navy'}`}>{value === 'all' ? (fa ? 'همه' : 'All') : translateValue(value, language, ['', ''])}</button>)}
            </div>}
            {visible.length === 0 ? <EmptyState title={fa ? 'رسانهای یافت نشد.' : 'No media found.'} text={fa ? 'دستهبندی دیگری را انتخاب کنید.' : 'Choose another category.'} /> : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visible.map(item => <article className="overflow-hidden border border-slate-200 bg-white" key={item.id}>
                <div className="relative aspect-video overflow-hidden bg-mist"><MediaEmbed item={item} className="absolute inset-0 h-full w-full" /></div>
                <div className="p-6">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-gold">{mediaKindLabel(item, language)}{item.category ? ` · ${translateValue(item.category, language, ['', ''])}` : ''}</span>
                  <h3 className="mt-3 font-display text-2xl text-navy">{item.title || (fa ? 'رسانه' : 'Media')}</h3>
                  {item.description && <p className="mt-2 text-sm leading-7 text-slate-500">{item.description}</p>}
                </div>
              </article>)}
            </div>}
          </>}
        </Container>
      </section>
    </main>
  )
}
