import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Container } from '../../components/UI'
import { ErrorState, LoadingState, PageMeta, usePublishedData } from './shared'
import { formatFaNumber, InfoField, StatusBadge, type ApartmentDetailRecord } from './apartmentShared'

export default function ApartmentDetail() {
  const { id = '' } = useParams()
  const { data, loading, error, retry } = usePublishedData<ApartmentDetailRecord>(`/api/apartments/${encodeURIComponent(id)}`)
  const [activeImage, setActiveImage] = useState(0)
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState('')

  const images = data && Array.isArray(data.images) ? data.images : []
  const currentImage = images[activeImage]?.image_url || ''

  async function submitInquiry(event: FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      setFormError('لطفاً نام، شماره تماس و پیام را کامل کنید.')
      return
    }
    setSending(true)
    setFormError('')
    try {
      const response = await fetch(`/api/apartments/${encodeURIComponent(id)}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const payload = (await response.json().catch(() => null)) as { error?: string } | null
      if (!response.ok) throw new Error(payload?.error || 'ارسال درخواست ناموفق بود. لطفاً دوباره تلاش کنید.')
      setSent(true)
      setForm({ name: '', phone: '', message: '' })
    } catch (caught) {
      setFormError(caught instanceof Error && caught.message ? caught.message : 'ارسال درخواست ناموفق بود. لطفاً دوباره تلاش کنید.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main dir="rtl">
      <PageMeta title={data ? `واحد ${data.unit_number} | فروشات` : 'جزئیات واحد'} description="مشخصات کامل واحد و فرم درخواست خرید." />
      {loading ? (
        <div className="py-24">
          <Container>
            <LoadingState label="در حال دریافت اطلاعات واحد..." />
          </Container>
        </div>
      ) : error || !data ? (
        <div className="py-24">
          <Container>
            <ErrorState title="واحد پیدا نشد." text="اتصال به سرور برقرار نشد یا این واحد دیگر موجود نیست." retryLabel="تلاش مجدد" onRetry={retry} />
            <div className="mt-6 text-center">
              <Link className="text-xs font-bold text-gold" to="/apartments">بازگشت به فروشات</Link>
            </div>
          </Container>
        </div>
      ) : (
        <section className="py-16">
          <Container>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gold">
              <Link to="/apartments">فروشات</Link>
              <span className="mx-2 text-slate-400">/</span>
              <Link to={`/apartments/building/${data.building_id}`}>{data.building_name}</Link>
            </div>

            <div className="mt-8 grid gap-10 lg:grid-cols-2">
              <div>
                <div className="h-72 overflow-hidden border border-slate-200 bg-mist sm:h-96">
                  {currentImage ? (
                    <img className="h-full w-full object-cover" src={currentImage} alt={`واحد ${data.unit_number}`} />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-gradient-to-br from-slate-900 to-slate-600">
                      <span className="font-display text-4xl text-gold">واحد {data.unit_number}</span>
                    </div>
                  )}
                </div>
                {images.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {images.map((image, index) => (
                      <button
                        className={`h-20 w-24 overflow-hidden border-2 transition ${index === activeImage ? 'border-gold' : 'border-slate-200 opacity-70 hover:opacity-100'}`}
                        key={image.id}
                        type="button"
                        onClick={() => setActiveImage(index)}
                        aria-label={`تصویر ${formatFaNumber(index + 1)}`}
                      >
                        <img className="h-full w-full object-cover" src={image.image_url} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h1 className="font-display text-4xl text-navy">واحد {data.unit_number}</h1>
                  <StatusBadge status={data.status} />
                </div>
                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-gold">
                  {data.building_name}
                  {data.building_address ? ` — ${data.building_address}` : ''}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <InfoField label="طبقه" value={formatFaNumber(data.floor)} />
                  <InfoField label="مساحت" value={`${formatFaNumber(data.area)} متر مربع`} />
                  <InfoField label="تعداد اتاق" value={formatFaNumber(data.rooms)} />
                  <InfoField label="قیمت" value={formatFaNumber(data.price)} />
                </div>

                <div className="mt-6 border border-slate-200 bg-white p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">توضیحات</span>
                  <p className="mt-2 text-sm leading-8 text-slate-600">{data.description || 'برای دریافت توضیحات تکمیلی این واحد با ما در تماس باشید.'}</p>
                </div>

                <div className="mt-8 border border-slate-200 bg-slate-50 p-6">
                  <h2 className="font-display text-2xl text-navy">درخواست خرید</h2>
                  <p className="mt-1 text-xs text-slate-500">فرم زیر را تکمیل کنید؛ کارشناسان ما با شما تماس می‌گیرند.</p>

                  {sent ? (
                    <div className="mt-5 border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
                      درخواست شما با موفقیت ثبت شد. به‌زودی با شما تماس گرفته می‌شود.
                    </div>
                  ) : (
                    <form className="mt-5 grid gap-4" onSubmit={submitInquiry}>
                      <label className="block">
                        <span className="mb-1 block text-xs font-bold text-navy">نام</span>
                        <input
                          className="w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-gold"
                          value={form.name}
                          onChange={event => setForm({ ...form, name: event.target.value })}
                          placeholder="نام و نام خانوادگی"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-xs font-bold text-navy">شماره تماس</span>
                        <input
                          className="w-full border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-gold"
                          value={form.phone}
                          onChange={event => setForm({ ...form, phone: event.target.value })}
                          placeholder="۰۷۰۰۰۰۰۰۰۰"
                          inputMode="tel"
                        />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-xs font-bold text-navy">پیام</span>
                        <textarea
                          className="min-h-28 w-full resize-y border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-gold"
                          value={form.message}
                          onChange={event => setForm({ ...form, message: event.target.value })}
                          placeholder="درخواست یا سؤال خود را بنویسید..."
                        />
                      </label>
                      {formError && <p className="border border-red-200 bg-red-50 p-3 text-xs text-red-700">{formError}</p>}
                      <button className="bg-navy px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-gold hover:text-navy disabled:opacity-60" type="submit" disabled={sending}>
                        {sending ? 'در حال ارسال...' : 'ارسال درخواست'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}
    </main>
  )
}
