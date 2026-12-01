import { Link } from 'react-router-dom'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { EmptyState, ErrorState, LoadingState, PageMeta, PublicHeading, PublicHero, usePublishedData } from './shared'
import { formatFaNumber, truncateText, type BuildingRecord } from './apartmentShared'

export default function ApartmentSales() {
  const { data, loading, error, retry } = usePublishedData<BuildingRecord[]>('/api/apartment-buildings')
  const items = Array.isArray(data) ? data : []

  return (
    <main dir="rtl">
      <PageMeta title="فروشات" description="ساختمان‌ها و واحد‌های قابل فروش خراسانی گروپ با مشخصات شفاف و قیمت مشخص." />
      <PublicHero eyebrow="فروشات" title="خانه‌ای که انتخاب می‌کنید، آینده‌ای که می‌سازید." image={images.building} description="ساختمان‌ها و واحد‌های مسکونی با مشخصات کامل، وضعیت لحظه‌ای و فرآیند خرید مطمئن." />
      <section className="py-24">
        <Container>
          <PublicHeading
            eyebrow="ساختمان‌ها"
            title="ساختمان‌های قابل فروش"
            text="برای دیدن جزئیات هر ساختمان و واحد‌های آن، روی «مشاهده جزئیات» کلیک کنید."
            centered
          />
          {loading ? (
            <LoadingState label="در حال دریافت ساختمان‌ها..." />
          ) : error ? (
            <ErrorState title="دریافت ساختمان‌ها ناموفق بود." text="اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید." retryLabel="تلاش مجدد" onRetry={retry} />
          ) : items.length === 0 ? (
            <EmptyState title="هنوز ساختمانی ثبت نشده است." text="ساختمان‌های قابل فروش به‌زودی در همین بخش نمایش داده می‌شوند." href="/contact" linkLabel="تماس با ما" />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(building => (
                <article className="flex h-full flex-col overflow-hidden border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl" key={building.id}>
                  <div className="h-52 bg-mist">
                    {building.image ? (
                      <img className="h-full w-full object-cover" src={building.image} alt={building.name} loading="lazy" />
                    ) : (
                      <div className="grid h-full w-full place-items-center bg-gradient-to-br from-slate-900 to-slate-600">
                        <span className="font-display text-4xl text-gold">{building.name.slice(0, 2).toUpperCase()}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl text-navy">{building.name}</h3>
                    {building.address && <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-gold">{building.address}</p>}
                    <p className="mt-3 text-sm leading-7 text-slate-600">{truncateText(building.description)}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                      <div>
                        <span className="block text-[11px] text-slate-400">کل واحدها</span>
                        <strong className="text-sm font-bold text-navy">{formatFaNumber(building.total_apartments)}</strong>
                      </div>
                      <div>
                        <span className="block text-[11px] text-slate-400">واحدهای موجود</span>
                        <strong className="text-sm font-bold text-emerald-600">{formatFaNumber(building.available_apartments)}</strong>
                      </div>
                    </div>
                    <Link className="mt-auto inline-block self-start border-b-2 border-gold pb-1 pt-5 text-xs font-bold text-navy transition hover:text-gold" to={`/apartments/building/${building.id}`}>
                      مشاهده جزئیات
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </Container>
      </section>
    </main>
  )
}
