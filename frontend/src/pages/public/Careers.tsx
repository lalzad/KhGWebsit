import { useState } from 'react'
import type { FormEvent } from 'react'
import { images } from '../../data/site'
import { Container } from '../../components/UI'
import { useLanguage } from '../../hooks/useLanguage'
import { EmptyState, ErrorState, LoadingState, PageMeta, PublicHeading, PublicHero, RichText, formatDate, translateValue, usePublishedData, type Job } from './shared'

type FormStatus = { kind: 'idle' | 'sending' | 'success' | 'error'; message?: string }

export default function Careers() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const { data, loading, error, retry } = usePublishedData<Job[]>(`/api/jobs?language=${language}`)
  const [status, setStatus] = useState<FormStatus>({ kind: 'idle' })
  const now = Date.now()
  const jobs = (Array.isArray(data) ? data : []).filter(item => item.is_active !== false && (!item.deadline || new Date(item.deadline).getTime() >= now))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const entered = new FormData(form)
    const payload = new FormData()
    payload.append('name', String(entered.get('name') || '').trim())
    payload.append('email', String(entered.get('email') || '').trim())
    payload.append('phone', String(entered.get('phone') || '').trim())
    payload.append('message', String(entered.get('message') || '').trim())
    payload.append('language', language)
    const jobId = String(entered.get('job_id') || '').trim()
    if (jobId) payload.append('job_id', jobId)
    const cv = entered.get('cv')
    if (cv instanceof File && cv.size > 0) payload.append('cv', cv)
    setStatus({ kind: 'sending' })
    try {
      const response = await fetch('/api/applications', { method: 'POST', body: payload })
      if (!response.ok) {
        const details = await response.json().catch(() => ({ error: '' })) as { error?: string }
        throw new Error(details.error || (fa ? 'ارسال درخواست ناموفق بود.' : 'Your application could not be submitted.'))
      }
      form.reset()
      setStatus({ kind: 'success' })
    } catch (caught) {
      setStatus({ kind: 'error', message: caught instanceof Error ? caught.message : (fa ? 'ارسال درخواست ناموفق بود.' : 'Your application could not be submitted.') })
    }
  }

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <PageMeta title={fa ? 'فرصتهای شغلی' : 'Careers'} description={fa ? 'فرصتهای شغلی منتشرشده و ثبت درخواست در خراسانی گروپ.' : 'Published job openings and applications at Khorasani Group.'} />
      <PublicHero eyebrow={fa ? 'فرصتهای شغلی' : 'Careers'} title={fa ? 'به کاری بپیوندید که اهمیت دارد.' : 'Join the work that matters.'} image={images.team} description={fa ? 'با تیمی از متخصصان، پروژههایی بسازید که جوامع را پیش میبرند.' : 'Build projects that move communities forward with a team of dedicated professionals.'} />
      <section className="py-24">
        <Container>
          <PublicHeading eyebrow={fa ? 'زندگی کاری در خراسانی گروپ' : 'Life at Khorasani'} title={fa ? 'مردم، پیشرفت را ممکن میسازند.' : 'People make progress possible.'} text={fa ? 'ما به دنبال افرادی هستیم که تجربه، دقت و تعهد خود را به کارهای ماندگار بیاورند.' : 'We look for people who bring experience, discipline, and commitment to lasting work.'} />
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-3xl text-navy">{fa ? 'موقعیتهای منتشرشده' : 'Published positions'}</h2>
              <div className="mt-8 space-y-5">
                {loading ? <LoadingState label={fa ? 'در حال دریافت فرصتهای شغلی...' : 'Loading job openings...'} /> : error ? <ErrorState title={fa ? 'دریافت مشاغل ناموفق بود.' : 'Jobs could not be loaded.'} text={fa ? 'اتصال به سرور برقرار نشد. لطفاً دوباره تلاش کنید.' : 'The server could not be reached. Please try again.'} retryLabel={fa ? 'تلاش مجدد' : 'Retry'} onRetry={retry} /> : jobs.length === 0 ? <EmptyState title={fa ? 'در حال حاضر موقعیتی منتشر نشده است.' : 'No open positions right now.'} text={fa ? 'در صورت وجود موقعیت جدید، در اینجا نمایش داده میشود. میتوانید درخواست عمومی ارسال کنید.' : 'New openings will appear here. You can still send a general application.'} /> : jobs.map(item => <article className="border-t-2 border-gold bg-white p-6 shadow-sm" key={item.id}>
                  <div className="flex flex-wrap justify-between gap-3">
                    <h3 className="font-display text-2xl text-navy">{item.title}</h3>
                    {item.deadline && <span className="text-[11px] font-bold uppercase tracking-widest text-gold">{fa ? 'مهلت' : 'Deadline'}: {formatDate(item.deadline, language)}</span>}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span>{translateValue(item.department, language, ['', ''])}</span>
                    <span>◉ {translateValue(item.location, language, [fa ? 'کابل' : 'Kabul', fa ? 'کابل' : 'Kabul'])}</span>
                    <span>{translateValue(item.category, language, ['', ''])}</span>
                  </div>
                  <RichText value={item.description} className="mt-4 text-sm" />
                  {item.requirements && <div className="mt-4 text-sm"><b className="text-xs text-navy">{fa ? 'شرایط' : 'Requirements'}</b><RichText value={item.requirements} className="text-sm" /></div>}
                </article>)}
              </div>
            </div>
            <div>
              <h2 className="font-display text-3xl text-navy">{fa ? 'ارسال درخواست' : 'Apply now'}</h2>
              {status.kind === 'success' ? <div className="mt-8 bg-mist p-8" role="status">
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold">{fa ? 'دریافت شد' : 'Received'}</span>
                <h3 className="mt-4 font-display text-3xl text-navy">{fa ? 'درخواست شما ارسال شد.' : 'Your application has been sent.'}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{fa ? 'تیم ما درخواست شما را بررسی کرده و در صورت نیاز با شما تماس میگیرد.' : 'Our team will review your application and contact you when appropriate.'}</p>
                <button className="mt-6 border-b border-gold pb-1 text-xs font-bold uppercase tracking-wider text-navy" type="button" onClick={() => setStatus({ kind: 'idle' })}>{fa ? 'ارسال درخواست دوباره' : 'Submit another application'}</button>
              </div> : <form className="mt-8 grid gap-5 bg-mist p-6 md:p-9" onSubmit={submit}>
                <label className="text-xs font-bold uppercase tracking-wider text-navy">{fa ? 'نام و نام خانوادگی' : 'Full name'}<input required name="name" className="form-input" placeholder={fa ? 'نام و نام خانوادگی' : 'Full name'} /></label>
                <label className="text-xs font-bold uppercase tracking-wider text-navy">{fa ? 'آدرس ایمیل' : 'Email address'}<input required name="email" type="email" className="form-input" placeholder="you@example.com" /></label>
                <label className="text-xs font-bold uppercase tracking-wider text-navy">{fa ? 'شماره تماس (اختیاری)' : 'Phone (optional)'}<input name="phone" type="tel" className="form-input" placeholder="+93 ..." /></label>
                {jobs.length > 0 && <label className="text-xs font-bold uppercase tracking-wider text-navy">{fa ? 'سمت مورد نظر' : 'Position'}<select name="job_id" className="form-input" defaultValue="">
                  <option value="">{fa ? 'درخواست عمومی' : 'General application'}</option>
                  {jobs.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}
                </select></label>}
                <label className="text-xs font-bold uppercase tracking-wider text-navy">{fa ? 'رزومه (اختیاری)' : 'CV (optional)'}<input name="cv" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.gif" className="form-input" /></label>
                <label className="text-xs font-bold uppercase tracking-wider text-navy">{fa ? 'پیام شما' : 'Your message'}<textarea name="message" className="form-input" rows={5} placeholder={fa ? 'درباره تجربه خود بنویسید...' : 'Tell us about your experience...'} /></label>
                {status.kind === 'error' && <p className="text-sm text-red-700" role="alert">{status.message}</p>}
                <button className="inline-flex items-center justify-center gap-4 border-0 bg-gold px-5 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:-translate-y-0.5 hover:bg-[#ad8229] disabled:opacity-60" type="submit" disabled={status.kind === 'sending'}>{status.kind === 'sending' ? (fa ? 'در حال ارسال...' : 'Sending...') : (fa ? 'ارسال درخواست' : 'Submit application')} <span aria-hidden>↗</span></button>
                <p className="text-[11px] leading-5 text-slate-400">{fa ? 'فایل رزومه اختیاری است و حداکثر ۱۵ مگابایت باید باشد.' : 'A CV file is optional and must be no larger than 15 MB.'}</p>
              </form>}
            </div>
          </div>
        </Container>
      </section>
    </main>
  )
}
