import { useEffect, useState } from 'react'
import { Button, Container, HeroSection, SectionHeading } from '../components/UI'
import { images } from '../data/site'
import { useLanguage } from '../hooks/useLanguage'
import { SEO } from './Pages'

type AboutContent = { title?: string; description?: string; image_url?: string }

export default function AboutDynamic() {
  const { language } = useLanguage()
  const [content, setContent] = useState<AboutContent>({})
  useEffect(() => {
    fetch(`/api/pages/about?language=${language}`).then(response => response.ok ? response.json() : null).then(value => { if (value) setContent(value) }).catch(() => undefined)
  }, [language])
  const title = content.title || (language === 'fa' ? 'هدف در هر پروژه.' : 'Purpose in every project.')
  const description = content.description || (language === 'fa' ? 'خراسانی گروپ از سال ۲۰۰۸ از یک شرکت ساختمانی به شریک قابل اعتماد و چندبخشی برای پروژه‌های مهم افغانستان تبدیل شده است.' : 'Since 2008, Khorasani Group has grown from a construction company into a trusted, multi-sector partner for Afghanistan’s most important projects.')
  const image = content.image_url || images.team
  return <main><SEO title="About us" description="Learn about Khorasani Group, our people, values, and purpose." /><HeroSection eyebrow="About Khorasani Group" title={title} image={image} /><section className="py-24"><Container className="grid items-center gap-12 md:grid-cols-2"><img className="h-[460px] w-full object-cover" src={image} alt={language === 'fa' ? 'تیم خراسانی گروپ' : 'Khorasani Group team'} /><div><SectionHeading eyebrow="Our story" title="Local knowledge. Global standards." /><p className="text-lg leading-8 text-slate-500">{description}</p><p className="mt-5 leading-7 text-slate-500">{language === 'fa' ? 'کارکنان ما تجربه عملی ساحوی، نظم مهندسی و شناخت عمیقی از جوامعی دارند که به آن‌ها خدمت می‌کنیم.' : 'Our people bring practical field experience, engineering discipline, and a deep understanding of the communities we serve.'}</p><Button href="/contact">Start a conversation</Button></div></Container></section><section className="bg-mist py-24"><Container><SectionHeading eyebrow="What guides us" title="Values that stand the test of time." centered /><div className="grid gap-8 md:grid-cols-4">{[['01','Integrity','We do what we say, and hold ourselves accountable.'],['02','Excellence','We pursue the highest standard in every detail.'],['03','People first','We create safe workplaces and stronger communities.'],['04','Progress','We embrace innovation that creates lasting value.']].map(([number, value, text]) => <div key={value}><b className="text-gold">{number}</b><h3 className="mt-5 font-display text-2xl text-navy">{value}</h3><p className="mt-3 text-sm leading-6 text-slate-500">{text}</p></div>)}</div></Container></section></main>
}
