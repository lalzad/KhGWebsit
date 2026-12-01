import { useEffect, useState } from 'react'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { EmptyState, ErrorState, LoadingState, MediaEmbed, PageMeta, PublicHeading, PublicHero, translateValue, usePublishedData, type GalleryItem } from './shared'

export default function Gallery() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const photos = usePublishedData<GalleryItem[]>(`/api/gallery?language=${language}`)
  const albums = usePublishedData<string[]>('/api/gallery/albums')
  const [album, setAlbum] = useState('all')
  const [active, setActive] = useState<number | null>(null)
  const items = Array.isArray(photos.data) ? photos.data : []
  const publishedAlbums = Array.isArray(albums.data) ? albums.data.filter(Boolean) : []
  const availableAlbums = ['all', ...Array.from(new Set([...publishedAlbums, ...items.map(item => item.album || '').filter(Boolean)]))]
  const visible = album === 'all' ? items : items.filter(item => (item.album || '') === album)

  useEffect(() => {
    setActive(null)
  }, [album, language])

  useEffect(() => {
    if (active === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null)
      if (event.key === 'ArrowRight') setActive(value => value === null ? null : (value + 1) % visible.length)
      if (event.key === 'ArrowLeft') setActive(value => value === null ? null : (value - 1 + visible.length) % visible.length)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, visible.length])

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={fa ? 'گالری' : 'Gallery'} description={fa ? 'تصاویر و لحظههای منتشرشده از فعالیتهای خراسانی گروپ.' : 'Published photos and moments from Khorasani Group activities.'} />
      <PublicHero eyebrow={fa ? 'گالری' : 'Gallery'} title={fa ? 'مردم، پشتوانه پیشرفت هستند.' : 'The people behind progress.'} image={images.event} description={fa ? 'نگاهی نزدیکتر به کارها و رویدادهای منتشرشده ما.' : 'A closer look at our published work and events.'} />
      <section className="py-24">
        <Container>
          <PublicHeading eyebrow={fa ? 'تصاویر و لحظهها' : 'Photos and moments'} title={fa ? 'آلبومهای منتشرشده' : 'Published albums'} text={fa ? 'آلبوم و تصویر مورد نظر خود را انتخاب کنید.' : 'Choose an album and open any photo for a closer view.'} />
          {photos.loading ? <LoadingState label={fa ? 'در حال دریافت آلبومها...' : 'Loading albums...'} /> : photos.error ? <ErrorState title={fa ? 'دریافت گالری ناموفق بود.' : 'The gallery could not be loaded.'} text={fa ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.' : 'The server could not be reached. Please try again.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={photos.retry} /> : items.length === 0 ? <EmptyState title={fa ? 'تصویری منتشر نشده است.' : 'No photos published yet.'} text={fa ? 'تصاویر منتشرشده در اینجا نمایش داده میشوند.' : 'Published photos will appear here when available.'} href="/news" linkLabel={fa ? 'اخبار' : 'News'} /> : <>
            <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label={fa ? 'آلبومها' : 'Albums'}>
              {availableAlbums.map(value => <button key={value} type="button" aria-pressed={album === value} onClick={() => setAlbum(value)} className={`border px-4 py-2 text-xs font-bold transition ${album === value ? 'border-gold bg-gold text-white' : 'border-slate-200 text-slate-500 hover:border-gold hover:text-navy'}`}>{value === 'all' ? (fa ? 'همه' : 'All') : translateValue(value, language, [fa ? 'بدون آلبوم' : 'Unsorted', fa ? 'بدون آلبوم' : 'Unsorted'])}</button>)}
            </div>
            {visible.length === 0 ? <EmptyState title={fa ? 'در این آلبوم تصویری نیست.' : 'This album is empty.'} text={fa ? 'آلبوم دیگری را انتخاب کنید.' : 'Choose another album.'} /> : <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {visible.map((item, index) => <div className="group relative h-56 overflow-hidden bg-mist" key={item.id}>
                {item.media_type === 'video' ? <MediaEmbed item={{ url: item.image_url || '', media_type: 'image', title: item.title || '', thumbnail_url: item.image_url }} className="h-full w-full" /> : <button className="h-full w-full" type="button" onClick={() => setActive(index)} aria-label={item.title || (fa ? 'باز کردن تصویر' : 'Open photo')}>
                  <img className="h-full w-full object-cover transition duration-500 group-hover:scale-105" src={item.image_url || images.event} alt={item.title || ''} loading="lazy" />
                </button>}
                {(item.title || item.album) && <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-navy/80 p-3 text-right text-xs text-white">{item.title || translateValue(item.album, language, ['', ''])}</span>}
              </div>)}
            </div>}
          </>}
        </Container>
      </section>
      {active !== null && visible[active] && <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/95 p-6" role="dialog" aria-modal="true" aria-label={fa ? 'نمایش تصویر' : 'Photo viewer'} onClick={() => setActive(null)}>
        <button className="absolute right-6 top-5 text-4xl text-white" type="button" aria-label={fa ? 'بستن' : 'Close gallery'} onClick={() => setActive(null)}>×</button>
        {visible.length > 1 && <>
          <button className="absolute start-4 top-1/2 -translate-y-1/2 border border-white/40 px-4 py-3 text-white transition hover:border-gold hover:text-gold" type="button" aria-label={fa ? 'تصویر قبل' : 'Previous photo'} onClick={event => { event.stopPropagation(); setActive(value => value === null ? null : (value - 1 + visible.length) % visible.length) }}>{fa ? '‹' : '←'}</button>
          <button className="absolute end-4 top-1/2 -translate-y-1/2 border border-white/40 px-4 py-3 text-white transition hover:border-gold hover:text-gold" type="button" aria-label={fa ? 'تصویر بعد' : 'Next photo'} onClick={event => { event.stopPropagation(); setActive(value => value === null ? null : (value + 1) % visible.length) }}>{fa ? '›' : '→'}</button>
        </>}
        <div className="max-w-5xl text-center" onClick={event => event.stopPropagation()}>
          <img className="mx-auto max-h-[78vh] max-w-full object-contain" src={visible[active].image_url || images.event} alt={visible[active].title || ''} />
          <div className="mt-4 text-sm text-slate-200">
            <p>{visible[active].title || ''}</p>
            {visible[active].description && <p className="mt-2 text-xs text-slate-400">{visible[active].description}</p>}
          </div>
        </div>
      </div>}
    </main>
  )
}
