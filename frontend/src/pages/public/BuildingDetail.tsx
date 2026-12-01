import { Link, useParams } from 'react-router-dom'
import { Container } from '../../components/UI'
import { EmptyState, ErrorState, LoadingState, PageMeta, usePublishedData } from './shared'
import { formatFaNumber, StatusBadge, truncateText, type BuildingRecord } from './apartmentShared'

export default function BuildingDetail() {
  const { id = '' } = useParams()
  const { data, loading, error, retry } = usePublishedData<BuildingRecord>(`/api/apartment-buildings/${encodeURIComponent(id)}`)
  const apartments = data && Array.isArray(data.apartments) ? data.apartments : []

  return (
    <main dir="rtl">
      <PageMeta title={data ? `${data.name} | فروشات` : 'جزئیات ساختمان'} description="جزئیات ساختمان و واحد‌های قابل فروش." />
      {loading ? (
        <div className="py-24">
          <Container>
            <LoadingState label="در حال دریافت اطلاعات ساختمان..." />
          </Container>
        </div>
      ) : error || !data ? (
        <div className="py-24">
          <Container>
            <ErrorState
              title="ساختمان پیدا نشد."
              text="اتصال به سرور برقرار نشد یا این ساختمان دیگر موجود نیست."
              retryLabel="تلاش مجدد"
              onRetry={retry}
            />
            <div className="mt-6 text-center">
              <Link className="text-xs font-bold text-gold" to="/apartments">بازگشت به فروشات</Link>
            </div>
          </Container>
        </div>
      ) : (
        <>
          <section className="bg-slate-900 text-white">
            <div className="h-64 w-full bg-mist sm:h-80">
              {data.image ? (
                <img className="h-full w-full object-cover" src={data.image} alt={data.name} />
              ) : (
                <div className="grid h-full w-full place-items-center bg-gradient-to-br from-slate-900 to-slate-600">
                  <span className="font-display text-5xl text-gold">{data.name.slice(0, 2).toUpperCase()}</span>
                </div>
              )}
            </div>
            <Container className="py-12">
              <Link className="text-[11px] font-bold uppercase tracking-wider text-gold" to="/apartments">فروشات</Link>
              <h1 className="mt-4 font-display text-4xl md:text-5xl">{data.name}</h1>
              {data.address && <p className="mt-3 text-sm font-bold text-slate-300">{data.address}</p>}
              {data.description && <p className="mt-5 max-w-3xl text-sm leading-8 text-slate-200">{data.description}</p>}
            </Container>
          </section>

          <section className="py-20">
            <Container>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gold">واحدها</span>
                  <h2 className="mt-2 font-display text-3xl text-navy">واحدهای این ساختمان</h2>
                </div>
                <span className="text-xs text-slate-500">تعداد کل واحد‌ها: {formatFaNumber(apartments.length)}</span>
              </div>

              {apartments.length === 0 ? (
                <EmptyState title="هنوز واحدی برای این ساختمان ثبت نشده است." text="واحدهای قابل فروش به‌زودی اضافه می‌شوند." href="/contact" linkLabel="تماس با ما" />
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {apartments.map(apartment => (
                    <article className="flex h-full flex-col overflow-hidden border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl" key={apartment.id}>
                      <div className="h-40 bg-mist">
                        {apartment.images && apartment.images.length > 0 ? (
                          <img className="h-full w-full object-cover" src={apartment.images[0].image_url} alt={`واحد ${apartment.unit_number}`} loading="lazy" />
                        ) : (
                          <div className="grid h-full w-full place-items-center bg-gradient-to-br from-slate-800 to-slate-500">
                            <span className="font-display text-3xl text-gold">واحد {apartment.unit_number}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-display text-xl text-navy">واحد {apartment.unit_number}</h3>
                          <StatusBadge status={apartment.status} />
                        </div>
                        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                          <div className="border border-slate-100 bg-slate-50 p-3">
                            <dt className="text-[11px] text-slate-400">طبقه</dt>
                            <dd className="font-bold text-navy">{formatFaNumber(apartment.floor)}</dd>
                          </div>
                          <div className="border border-slate-100 bg-slate-50 p-3">
                            <dt className="text-[11px] text-slate-400">مساحت</dt>
                            <dd className="font-bold text-navy">{formatFaNumber(apartment.area)} متر مربع</dd>
                          </div>
                          <div className="border border-slate-100 bg-slate-50 p-3">
                            <dt className="text-[11px] text-slate-400">تعداد اتاق</dt>
                            <dd className="font-bold text-navy">{formatFaNumber(apartment.rooms)}</dd>
                          </div>
                          <div className="border border-slate-100 bg-slate-50 p-3">
                            <dt className="text-[11px] text-slate-400">قیمت</dt>
                            <dd className="font-bold text-navy">{formatFaNumber(apartment.price)}</dd>
                          </div>
                        </dl>
                        {apartment.description && <p className="mt-3 text-xs leading-6 text-slate-500">{truncateText(apartment.description, 110)}</p>}
                        <Link className="mt-auto inline-block self-start border-b-2 border-gold pb-1 pt-5 text-xs font-bold text-navy transition hover:text-gold" to={`/apartments/unit/${apartment.id}`}>
                          مشاهده واحد
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </Container>
          </section>
        </>
      )}
    </main>
  )
}
