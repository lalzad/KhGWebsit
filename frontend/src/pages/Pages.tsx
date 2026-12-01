import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { images, gallery, partners, projects, services } from '../data/site'
import { Button, ContactForm, Container, GalleryGrid, HeroSection, NewsCard, PartnerLogos, ProjectCard, SectionHeading, ServiceCard, StatsCounter } from '../components/UI'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useLanguage, type Language } from '../hooks/useLanguage'
import { contactText, mapsLink, telHref, useContactInformation, whatsappHref } from '../hooks/useContactSettings'
import { translate } from '../utils/i18n'
import { sanitizeHtml } from '../utils/sanitizeHtml'
export function SEO({ title, description }: { title: string; description: string }) { useDocumentMeta(title, description); return null }
const Shell = ({ children }: { children: ReactNode }) => <main>{children}</main>
export function Home() { return <Shell><SEO title="Building a stronger future" description="Khorasani Group delivers construction, road building, engineering, trading, and community development across Afghanistan." /><section className="flex min-h-[620px] items-center bg-cover bg-center text-white" style={{ backgroundImage: `linear-gradient(90deg,rgba(8,26,48,.94),rgba(8,26,48,.5)),url(${images.hero})` }}><Container><span className="text-[11px] font-bold uppercase tracking-[.2em] text-[#e5c477]">Khorasani Group · Est. 2008</span><h1 className="mt-6 max-w-3xl font-display text-6xl leading-none md:text-8xl">We build the<br /><em className="text-gold">future</em> forward.</h1><p className="mt-6 max-w-md text-lg leading-7 text-slate-200">Creating resilient infrastructure and exceptional spaces that move Afghanistan forward.</p><div className="mt-9 flex flex-wrap gap-5"><Button href="/projects" light>Explore our work</Button><a className="flex items-center gap-3 text-sm font-bold" href="/about"><span className="grid h-9 w-9 place-items-center rounded-full border border-white/50">▶</span> Discover Khorasani Group</a></div></Container></section><section className="py-24"><Container className="grid gap-10 md:grid-cols-[90px_1fr]"><div className="text-sm font-bold text-gold">01 <span className="text-slate-400">/ 04</span></div><div><SectionHeading eyebrow="Who we are" title="Built on trust. Driven by purpose." text="Khorasani Group is a diversified Afghan company delivering construction, road building, engineering, trading, and community development with one shared commitment: to create lasting value." /><Button href="/about">More about us</Button></div></Container></section><section className="bg-gold py-12 text-white"><Container><StatsCounter items={[['15+', 'Years of excellence'], ['120+', 'Projects delivered'], ['14', 'Provinces reached'], ['850+', 'People employed']]} /></Container></section><section className="py-24"><Container><SectionHeading eyebrow="What we do" title="Expertise that delivers." text="From the ground up, our integrated services turn ambitious ideas into enduring realities." /><div className="grid gap-1 bg-slate-200 md:grid-cols-3">{services.slice(0, 6).map(service => <ServiceCard key={service.title} service={service} />)}</div></Container></section><section className="bg-mist py-24"><Container><SectionHeading eyebrow="Selected work" title="Projects with a purpose." text="Every project is a promise to deliver quality, impact, and progress." /><div className="grid gap-6 md:grid-cols-3">{projects.slice(0, 3).map(project => <ProjectCard key={project.title} project={project} />)}</div></Container></section><section className="grid bg-navy text-white md:grid-cols-2"><div className="min-h-80 bg-cover bg-center" style={{ backgroundImage: `url(${images.charity})` }} /><div className="flex items-center p-10 md:p-20"><div><span className="text-[11px] font-bold uppercase tracking-[.18em] text-[#e5c477]">Our foundation</span><h2 className="mt-5 font-display text-5xl leading-tight">Progress means <em className="text-gold">everyone</em> moves forward.</h2><p className="mt-5 max-w-md leading-7 text-slate-300">Through our charity foundation, we invest in food security, education, emergency assistance, and the communities that make our work meaningful.</p><Button href="/charity" light>Our charity work</Button></div></div></section><section className="py-24"><Container><SectionHeading eyebrow="Trusted by many" title="Partners in progress." centered /><PartnerLogos names={partners} /></Container></section><section className="bg-navy py-16 text-white"><Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><span className="text-[11px] font-bold uppercase tracking-[.18em] text-[#e5c477]">Let’s build together</span><h2 className="mt-3 font-display text-5xl">Have a project in mind?</h2></div><Button href="/contact" light>Start a conversation</Button></Container></section></Shell> }
export function About() { return <Shell><SEO title="About us" description="Learn about Khorasani Group, our people, values, and purpose." /><HeroSection eyebrow="About Khorasani Group" title="Purpose in every project." image={images.team} /><section className="py-24"><Container className="grid items-center gap-12 md:grid-cols-2"><img className="h-[460px] w-full object-cover" src={images.team} alt="Khorasani Group team" /><div><SectionHeading eyebrow="Our story" title="Local knowledge. Global standards." /><p className="text-lg leading-8 text-slate-500">Since 2008, Khorasani Group has grown from a construction company into a trusted, multi-sector partner for Afghanistan’s most important projects.</p><p className="mt-5 leading-7 text-slate-500">Our people bring practical field experience, engineering discipline, and a deep understanding of the communities we serve.</p></div></Container></section><section className="bg-mist py-24"><Container><SectionHeading eyebrow="What guides us" title="Values that stand the test of time." centered /><div className="grid gap-8 md:grid-cols-4">{[['01','Integrity','We do what we say, and hold ourselves accountable.'],['02','Excellence','We pursue the highest standard in every detail.'],['03','People first','We create safe workplaces and stronger communities.'],['04','Progress','We embrace innovation that creates lasting value.']].map(([n,t,p]) => <div key={t}><b className="text-gold">{n}</b><h3 className="mt-5 font-display text-2xl text-navy">{t}</h3><p className="mt-3 text-sm leading-6 text-slate-500">{p}</p></div>)}</div></Container></section></Shell> }
export function Services() {
  const [items, setItems] = useState(services)
  useEffect(() => { fetch('/api/services').then(response => response.ok ? response.json() : Promise.reject(new Error('Services unavailable'))).then(records => { if (records.length) setItems(records.map((record: { title: string; description: string; image_url: string }) => ({ title: record.title, text: record.description, image: record.image_url || images.building }))) }).catch(() => undefined) }, [])
  return <Shell><SEO title="Services" description="Construction, roads, infrastructure, engineering, supervision, and site development services." /><HeroSection eyebrow="Our services" title="Capability at every scale." image={images.road} /><section className="py-24"><Container><SectionHeading eyebrow="What we do" title="One team. Complete delivery." text="Our multidisciplinary capabilities work together to reduce complexity and deliver better outcomes." centered /><div className="grid gap-1 bg-slate-200 md:grid-cols-4">{items.map(service => <ServiceCard key={service.title} service={service} />)}</div></Container></section></Shell>
}
export function Projects() {
  const [filter, setFilter] = useState<'All' | 'Construction' | 'Roads' | 'Infrastructure'>('All')
  const [items, setItems] = useState(projects)
  useEffect(() => {
    let active = true
    fetch('/api/projects').then(response => response.ok ? response.json() as Promise<Array<{ id: string; title: string; description: string; location: string; category: string; status: string; progress: number; image_url: string }>> : Promise.reject(new Error('Projects unavailable'))).then(records => {
      if (!active || !records.length) return
      setItems(records.map((record, index) => ({ title: record.title, location: record.location, status: record.status, progress: Number(record.progress) || 0, category: record.category === 'راه‌سازی' ? 'Roads' : record.category === 'زیربنا' ? 'Infrastructure' : 'Construction', image: record.image_url || [images.building, images.road, images.bridge][index % 3], description: record.description })))
    }).catch(() => undefined)
    return () => { active = false }
  }, [])
  const filtered = filter === 'All' ? items : items.filter(project => project.category === filter)
  return <Shell><SEO title="Projects" description="Explore Khorasani Group construction, road, and infrastructure projects across Afghanistan." /><HeroSection eyebrow="Our projects" title="Making progress visible." image={images.bridge} /><section className="py-24"><Container><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><SectionHeading eyebrow="Portfolio" title="Work that moves people." text="Explore a selection of projects delivered across Afghanistan." /><div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">{(['All','Construction','Roads','Infrastructure'] as const).map(option => <button className={`border px-4 py-2 text-xs font-bold ${filter === option ? 'border-gold bg-gold text-white' : 'border-slate-200 text-slate-500'}`} aria-pressed={filter === option} key={option} onClick={() => setFilter(option)}>{option}</button>)}</div></div><div className="grid gap-6 md:grid-cols-2">{filtered.map(project => <ProjectCard key={project.title} project={project} />)}</div></Container></section></Shell>
}
export function Donations() { return <Shell><SEO title="Donations" description="Support Khorasani Foundation programs through transparent giving and corporate sponsorship." /><HeroSection eyebrow="Give with purpose" title="Your support creates possibility." image={images.food} /><section className="py-24"><Container className="grid gap-12 md:grid-cols-2"><div><SectionHeading eyebrow="Make an impact" title="Together, we can make a measurable difference." text="Every contribution supports practical initiatives in food security, education, healthcare, and community development." /><div className="grid gap-4 md:grid-cols-2"><div className="border border-slate-200 p-6"><h3 className="font-display text-2xl text-navy">Bank transfer</h3><p className="mt-4 text-sm leading-6 text-slate-500">Account: Khorasani Foundation<br />IBAN: KGAF-0000-0000<br />Bank: Afghanistan International Bank</p></div><div className="border border-slate-200 p-6"><h3 className="font-display text-2xl text-navy">Corporate giving</h3><p className="mt-4 text-sm leading-6 text-slate-500">Partner with us on a campaign or community initiative.</p></div></div></div><div className="bg-mist p-8"><span className="text-[11px] font-bold uppercase tracking-[.18em] text-gold">Transparency</span><h2 className="mt-4 font-display text-4xl text-navy">Every contribution has a clear purpose.</h2><p className="mt-4 leading-7 text-slate-500">We publish program updates, work with local partners, and direct resources where they can create the greatest practical impact.</p><Button href="/contact">Become a sponsor</Button></div></Container></section><section className="bg-navy py-12 text-white"><Container><StatsCounter items={[['96%', 'Programs'], ['4%', 'Operations'], ['12k+', 'Beneficiaries'], ['18', 'Active partners']]} /></Container></section></Shell> }
export function Gallery() { return <Shell><SEO title="Gallery" description="Explore Khorasani Group project, charity, and community event photography." /><HeroSection eyebrow="Gallery" title="The people behind progress." image={images.event} /><section className="py-24"><Container><SectionHeading eyebrow="Photos and moments" title="A closer look at our work." text="From field teams to community partners, these moments bring our mission to life." /><GalleryGrid items={gallery} /></Container></section></Shell> }
type PublicNews = {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  title_en?: string
  excerpt_en?: string
  content_en?: string
  image_url: string
  category: string
  published_at: string | null
  created_at: string
}

type SiteLanguage = Language

function newsTitle(item: PublicNews, language: SiteLanguage) {
  return language === 'en' ? item.title_en || item.title : item.title || item.title_en || ''
}

function newsExcerpt(item: PublicNews, language: SiteLanguage) {
  if (language === 'en') return item.excerpt_en || item.excerpt || plainText(item.content_en || item.content)
  return item.excerpt || plainText(item.content) || item.excerpt_en || ''
}

function newsContent(item: PublicNews, language: SiteLanguage) {
  return language === 'en' ? item.content_en || item.content : item.content
}

function newsContentLanguage(item: PublicNews, language: SiteLanguage): SiteLanguage {
  return language === 'en' && (item.title_en?.trim() || item.content_en?.trim()) ? 'en' : 'fa'
}

function newsDate(value: string | null | undefined, language: SiteLanguage) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-GB', { dateStyle: 'long' }).format(date)
}

function plainText(html: string) {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export function News() {
  const { language } = useLanguage()
  const [items, setItems] = useState<PublicNews[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')

  useEffect(() => {
    let active = true
    fetch('/api/news')
      .then(response => response.ok ? response.json() as Promise<PublicNews[]> : Promise.reject(new Error('News unavailable')))
      .then(records => { if (active) setItems(records) })
      .catch(() => undefined)
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const categories = useMemo(() => ['All', ...Array.from(new Set(items.map(item => item.category).filter(Boolean)))], [items])
  const term = search.trim().toLocaleLowerCase()
  const filtered = items.filter(item => {
    const matchesCategory = category === 'All' || item.category === category
    const matchesSearch = !term || [newsTitle(item, language), newsExcerpt(item, language), item.category].some(value => value?.toLocaleLowerCase().includes(term))
    return matchesCategory && matchesSearch
  })

  return <Shell>
    <SEO title="News and insights" description="Latest updates from Khorasani Group projects, people, and foundation programs." />
    <HeroSection eyebrow="News & insights" title="Stories of progress." image={images.building} />
    <section className="py-24">
      <Container>
        <SectionHeading eyebrow="Latest updates" title="What’s happening at Khorasani Group." text={language === 'fa' ? 'آخرین اخبار و گزارش‌های خراسانی گروپ را مرور کنید.' : 'Browse the latest updates and reports from Khorasani Group.'} />
        <div className="mb-10 flex flex-col gap-4 border-y border-slate-200 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="News categories">
            {categories.map(value => <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)} className={`px-4 py-2 text-xs font-bold transition ${category === value ? 'bg-navy text-white' : 'border border-slate-200 text-slate-500 hover:border-gold hover:text-navy'}`}>{value === 'All' ? translate('All', language) : translate(value, language)}</button>)}
          </div>
          <label className="flex items-center gap-3 border-b border-slate-300 lg:w-72">
            <span className="text-xs font-bold text-slate-400">⌕</span>
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder={language === 'fa' ? 'جستجوی اخبار...' : 'Search news...'} className="w-full bg-transparent py-2 text-sm outline-none" />
          </label>
        </div>
        {loading ? <p className="text-sm text-slate-500">{language === 'fa' ? 'در حال دریافت اخبار...' : 'Loading news...'}</p> : filtered.length === 0 ? <p className="text-sm text-slate-500">{language === 'fa' ? 'خبری یافت نشد.' : 'No news found.'}</p> : <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{filtered.map(item => <NewsCard key={item.id} item={{ date: newsDate(item.published_at || item.created_at, language), title: newsTitle(item, language), text: newsExcerpt(item, language), image: item.image_url || images.building, href: `/news/${encodeURIComponent(item.slug)}`, category: translate(item.category, language) }} />)}</div>}
      </Container>
    </section>
  </Shell>
}

export function NewsDetail() {
  const { slug = '' } = useParams()
  const { language } = useLanguage()
  const [item, setItem] = useState<PublicNews | null>(null)
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    let active = true
    fetch(`/api/news/${encodeURIComponent(slug)}`)
      .then(async response => {
        if (response.status === 404) return null
        return response.ok ? response.json() as Promise<PublicNews> : Promise.reject(new Error('News unavailable'))
      })
      .then(record => {
        if (!active) return
        if (record) setItem(record)
        else setMissing(true)
      })
      .catch(() => { if (active) setMissing(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [slug])

  const title = item ? newsTitle(item, language) : ''
  const excerpt = item ? newsExcerpt(item, language) : ''
  const content = item ? newsContent(item, language) : ''

  return <Shell>
    <SEO title={title || (language === 'fa' ? 'اخبار' : 'News')} description={excerpt || 'Khorasani Group news'} />
    <HeroSection eyebrow="News & insights" title={title || (language === 'fa' ? 'اخبار' : 'News')} image={item?.image_url || images.building} />
    <section className="py-20">
      <Container className="grid gap-12 md:grid-cols-[240px_1fr]">
        {loading ? <p className="text-sm text-slate-500">{language === 'fa' ? 'در حال دریافت خبر...' : 'Loading article...'}</p> : missing ? <div className="md:col-span-2"><SectionHeading eyebrow="404" title={language === 'fa' ? 'خبر پیدا نشد.' : 'Article not found.'} /><Button href="/news">{language === 'fa' ? 'بازگشت به اخبار' : 'Back to news'}</Button></div> : item && <>
          <aside className="h-fit border-t-2 border-gold bg-mist p-6">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold">{translate(item.category, language)}</span>
            <p className="mt-4 text-sm font-bold text-navy">{newsDate(item.published_at || item.created_at, language)}</p>
            <Link className="mt-6 inline-block border-b border-gold pb-1 text-xs font-bold uppercase tracking-wider text-navy" to="/news">{language === 'fa' ? 'همه اخبار ↗' : 'All news ↗'}</Link>
          </aside>
          <article>
            <h1 className="font-display text-4xl leading-tight text-navy md:text-5xl">{title}</h1>
            {item.image_url && <img className="mt-8 h-[320px] w-full object-cover md:h-[460px]" src={item.image_url} alt={title} />}
            {excerpt && <p className="mt-8 border-r-4 border-gold pr-5 text-lg leading-8 text-slate-600">{excerpt}</p>}
            {content ? <div className="news-content mt-8" dir={newsContentLanguage(item, language) === 'fa' ? 'rtl' : 'ltr'} dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }} /> : <p className="mt-8 text-sm text-slate-500">{language === 'fa' ? 'متن این خبر به زبان انتخابی موجود نیست.' : 'This article is not available in the selected language.'}</p>}
          </article>
        </>}
      </Container>
    </section>
  </Shell>
}
export function Careers() { return <Shell><SEO title="Careers" description="Explore careers and submit an application to join Khorasani Group." /><HeroSection eyebrow="Careers" title="Join the work that matters." image={images.team} /><section className="py-24"><Container className="grid gap-12 md:grid-cols-2"><div><SectionHeading eyebrow="Life at Khorasani" title="People make progress possible." text="We are building a team of dedicated professionals who want to create meaningful work across Afghanistan." /><div className="grid gap-4"><div className="border-l-2 border-gold pl-5"><h3 className="font-display text-2xl text-navy">Growth</h3><p className="mt-2 text-sm text-slate-500">Learn from experienced teams and take on meaningful responsibility.</p></div><div className="border-l-2 border-gold pl-5"><h3 className="font-display text-2xl text-navy">Purpose</h3><p className="mt-2 text-sm text-slate-500">See your work improve communities and create opportunity.</p></div><div className="border-l-2 border-gold pl-5"><h3 className="font-display text-2xl text-navy">Benefits</h3><p className="mt-2 text-sm text-slate-500">Competitive packages, safe workplaces, and professional development.</p></div></div></div><div><h2 className="mb-6 font-display text-4xl text-navy">Apply today</h2><ContactForm application /></div></Container></section></Shell> }
export function Partners() { return <Shell><SEO title="Partners" description="Khorasani Group works with development, government, and commercial partners across Afghanistan." /><HeroSection eyebrow="Our partners" title="Stronger together." image={images.building} /><section className="py-24"><Container><SectionHeading eyebrow="Trusted by many" title="Partners in progress." text="We value long-term relationships built on transparency, capability, and shared outcomes." centered /><PartnerLogos names={partners} /><div className="mt-20 grid gap-12 md:grid-cols-2"><div><h2 className="font-display text-4xl text-navy">A dependable delivery partner.</h2><p className="mt-5 leading-7 text-slate-500">From public infrastructure to community programs, our partners rely on our local knowledge, disciplined delivery, and commitment to quality.</p></div><img className="h-72 w-full object-cover" src={images.team} alt="Khorasani Group partnership meeting" /></div></Container></section></Shell> }
export function Contact() {
  const { language } = useLanguage()
  const { contact } = useContactInformation()
  const fa = language === 'fa'
  const address = contactText(contact, 'address', language)
  const sectionTitle = contactText(contact, 'contact_section_title', language)
  const workingHours = contactText(contact, 'working_hours', language)
  const phone1 = contact?.phone_1 || ''
  const phone2 = contact?.phone_2 || ''
  const whatsapp = contact?.whatsapp || ''
  const email = contact?.email || ''
  const mapUrl = mapsLink(contact)
  const heroImage = contact?.contact_hero_image_url || images.building
  return (
    <Shell>
      <SEO title="Contact us" description="Contact Khorasani Group in Kabul about construction, engineering, partnerships, and community programs." />
      <HeroSection eyebrow="Contact us" title={contactText(contact, 'hero_title', language) || 'Contact us'} image={heroImage} />
      <section className="py-24">
        <Container className="grid gap-12 md:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Start a conversation" title={sectionTitle || 'We’re ready when you are.'} text="Tell us a little about your project or question. Our team will respond as soon as possible." />
            <div className="grid gap-6 border-t border-slate-200 pt-6 text-sm leading-7 text-slate-500">
              {address && <p><b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'آدرس' : 'Visit us'}</b><span className="whitespace-pre-line">{address}</span></p>}
              {(phone1 || phone2 || whatsapp) && <p><b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'تماس یا واتساپ' : 'Call or WhatsApp'}</b>{phone1 && <a href={telHref(phone1)} dir="ltr">{phone1}</a>}{phone2 && <a href={telHref(phone2)} dir="ltr">{phone2}</a>}{whatsapp && <a href={whatsappHref(whatsapp)} target="_blank" rel="noopener noreferrer" dir="ltr">{whatsapp}</a>}</p>}
              {email && <p><b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'ایمیل' : 'Email'}</b><a href={`mailto:${email}`} dir="ltr">{email}</a></p>}
              {workingHours && <p><b className="block text-xs uppercase tracking-wider text-navy">{fa ? 'ساعات کاری' : 'Working hours'}</b><span className="whitespace-pre-line">{workingHours}</span></p>}
            </div>
          </div>
          <ContactForm />
        </Container>
      </section>
      {mapUrl && <section className="grid min-h-80 place-items-center bg-cover bg-center text-center text-white" style={{ backgroundImage: `linear-gradient(#0f2d52cc,#0f2d52cc),url(${contact?.office_image_url || heroImage})` }}><div><span className="text-4xl text-gold">●</span><h2 className="mt-3 font-display text-4xl">{fa ? 'موقعیت دفتر' : 'Our office location'}</h2>{address && <p className="mt-2 whitespace-pre-line text-slate-200">{address}</p>}<a className="mt-5 inline-block border-b border-gold pb-1 text-xs font-bold uppercase tracking-wider" href={mapUrl} target="_blank" rel="noopener noreferrer">{fa ? 'باز کردن در Google Maps ↗' : 'Open in Google Maps ↗'}</a></div></section>}
    </Shell>
  )
}
