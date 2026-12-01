import { Button, Container } from '../components/UI'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useLanguage } from '../hooks/useLanguage'
import {
  contactText,
  mapsEmbed,
  mapsLink,
  telHref,
  useContactInformation,
  whatsappHref,
} from '../hooks/useContactSettings'

export default function ContactLocalized() {
  const { language } = useLanguage()
  const fa = language === 'fa'
  const { contact } = useContactInformation()

  const heroTitle = contactText(contact, 'hero_title', language)
  const heroSubtitle = contactText(contact, 'hero_subtitle', language)
  const sectionTitle = contactText(contact, 'contact_section_title', language)
  const address = contactText(contact, 'address', language)
  const workingHours = contactText(contact, 'working_hours', language)
  const phone1 = contact?.phone_1 || ''
  const phone2 = contact?.phone_2 || ''
  const whatsapp = contact?.whatsapp || ''
  const email = contact?.email || ''
  const mapUrl = mapsLink(contact)
  const mapFrame = mapsEmbed(contact)
  const heroImage = contact?.contact_hero_image_url || ''
  const officeImage = contact?.office_image_url || ''

  useDocumentMeta(
    fa ? 'تماس با خراسانی گروپ' : 'Contact Khorasani Group',
    fa ? 'با خراسانی گروپ در تماس شوید.' : 'Contact Khorasani Group about construction, engineering, partnerships, and community programs.',
  )

  return (
    <main dir={fa ? 'rtl' : 'ltr'}>
      <section
        className="flex min-h-[340px] items-center bg-navy bg-cover bg-center text-white"
        style={heroImage ? { backgroundImage: `linear-gradient(90deg,rgba(8,26,48,.94),rgba(8,26,48,.55)),url(${heroImage})` } : undefined}
      >
        <Container className="py-20">
          <span className="text-[11px] font-bold uppercase tracking-[.18em] text-[#e5c477]">
            {fa ? 'تماس با ما' : 'Contact us'}
          </span>
          {heroTitle && <h1 className="mt-5 max-w-4xl font-display text-5xl leading-none md:text-6xl">{heroTitle}</h1>}
          {heroSubtitle && <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-200">{heroSubtitle}</p>}
        </Container>
      </section>

      <section className="py-24">
        <Container className="grid gap-12 md:grid-cols-2">
          <div>
            <div className="mb-10 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-[.18em] text-gold">
                {fa ? 'آغاز یک گفتگو' : 'Start a conversation'}
              </span>
              {sectionTitle && <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight text-navy md:text-5xl">{sectionTitle}</h2>}
              <p className="mt-4 text-base leading-7 text-slate-500">
                {fa
                  ? 'درباره پروژه یا پرسش خود برای ما بنویسید. تیم ما در کوتاه‌ترین زمان پاسخ خواهد داد.'
                  : 'Tell us a little about your project or question. Our team will respond as soon as possible.'}
              </p>
            </div>

            <div className="grid gap-6 border-t border-slate-200 pt-6 text-sm leading-7 text-slate-500">
              {address && (
                <p>
                  <b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'آدرس' : 'Visit us'}</b>
                  <span className="whitespace-pre-line">{address}</span>
                </p>
              )}
              {(phone1 || phone2 || whatsapp) && (
                <p>
                  <b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'تماس یا واتساپ' : 'Call or WhatsApp'}</b>
                  <span className="flex flex-col gap-1">
                    {phone1 && <a href={telHref(phone1)} dir="ltr">{phone1}</a>}
                    {phone2 && <a href={telHref(phone2)} dir="ltr">{phone2}</a>}
                    {whatsapp && (
                      <a href={whatsappHref(whatsapp)} target="_blank" rel="noopener noreferrer" dir="ltr">{whatsapp}</a>
                    )}
                  </span>
                </p>
              )}
              {email && (
                <p>
                  <b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'ایمیل' : 'Email'}</b>
                  <a href={`mailto:${email}`} dir="ltr">{email}</a>
                </p>
              )}
              {workingHours && (
                <p>
                  <b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'ساعات کاری' : 'Working hours'}</b>
                  <span className="whitespace-pre-line">{workingHours}</span>
                </p>
              )}
              {mapUrl && (
                <p>
                  <b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'نقشه' : 'Google Maps'}</b>
                  <a href={mapUrl} target="_blank" rel="noopener noreferrer">{fa ? 'باز کردن در Google Maps ↗' : 'Open Google Maps ↗'}</a>
                </p>
              )}
            </div>
          </div>
          <LocalizedForm fa={fa} />
        </Container>
      </section>

      <section className="relative grid min-h-80 place-items-center overflow-hidden bg-cover bg-center text-center text-white" style={officeImage ? { backgroundImage: `linear-gradient(#0f2d52cc,#0f2d52cc),url(${officeImage})` } : undefined}>
        <div className="bg-navy/80 px-6 py-10">
          <span className="text-4xl text-gold">●</span>
          <h2 className="mt-3 font-display text-4xl">{fa ? 'ما را در دفتر خود پیدا کنید' : 'Find us at our office'}</h2>
          {address && <p className="mt-2 max-w-xl whitespace-pre-line text-slate-200">{address}</p>}
          {mapUrl && (
            <a className="mt-5 inline-block border-b border-gold pb-1 text-xs font-bold uppercase tracking-wider" href={mapUrl} target="_blank" rel="noopener noreferrer">
              {fa ? 'باز کردن در Google Maps ↗' : 'Open in Google Maps ↗'}
            </a>
          )}
        </div>
        {mapFrame && (
          <iframe
            className="mt-6 h-72 w-full max-w-3xl border-0"
            src={mapFrame}
            title={fa ? 'نقشه موقعیت شرکت' : 'Company location map'}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        )}
      </section>
    </main>
  )
}

function LocalizedForm({ fa }: { fa: boolean }) {
  return (
    <form className="grid gap-5 bg-mist p-6 md:p-9" onSubmit={event => { event.preventDefault(); alert(fa ? 'پیام شما با موفقیت ارسال شد.' : 'Your message has been sent successfully.') }}>
      <label className="text-xs font-bold uppercase tracking-wider text-navy">
        {fa ? 'نام شما' : 'Your name'}
        <input required className="form-input" placeholder={fa ? 'نام و نام خانوادگی' : 'Full name'} />
      </label>
      <label className="text-xs font-bold uppercase tracking-wider text-navy">
        {fa ? 'آدرس ایمیل' : 'Email address'}
        <input required type="email" className="form-input" placeholder={fa ? 'email@example.com' : 'you@example.com'} />
      </label>
      <label className="text-xs font-bold uppercase tracking-wider text-navy">
        {fa ? 'موضوع پیام' : 'How can we help?'}
        <select required className="form-input" defaultValue="">
          <option value="" disabled>{fa ? 'انتخاب موضوع' : 'Select a service'}</option>
          <option>{fa ? 'ساختمان‌سازی' : 'Construction'}</option>
          <option>{fa ? 'راه‌سازی' : 'Road building'}</option>
          <option>{fa ? 'مهندسی' : 'Engineering'}</option>
          <option>{fa ? 'همکاری' : 'Partnership'}</option>
        </select>
      </label>
      <label className="text-xs font-bold uppercase tracking-wider text-navy">
        {fa ? 'پیام شما' : 'Your message'}
        <textarea required className="form-input" rows={5} placeholder={fa ? 'درباره پروژه خود بنویسید...' : 'Tell us about your project...'} />
      </label>
      <Button type="submit">{fa ? 'ارسال پیام' : 'Send message'}</Button>
    </form>
  )
}
