import { useState } from 'react'
import PagesModule from '../../admin/modules/PagesModule'
import NewsModule from '../../admin/modules/NewsModule'
import GenericModule from '../../admin/modules/GenericModule'
import ContactInformationModule from '../../admin/modules/ContactInformationModule'
import HomeModule from '../../admin/modules/HomeModule'
import ApartmentSalesModule from '../../admin/modules/ApartmentSalesModule'
import { moduleConfigs } from '../../admin/modules/moduleConfigs'
import LanguageSwitcher from '../../admin/components/LanguageSwitcher'
import { useLanguage } from '../../hooks/useLanguage'

const modules = [
  { id: 'homepage', fa: 'صفحه اصلی', en: 'Home page' },
  { id: 'apartment-sales', fa: '🏢 فروشات', en: '🏢 Apartment Sales' },
  { id: 'pages', fa: 'مدیریت صفحات', en: 'Pages' },
  { id: 'news', fa: 'اخبار', en: 'News' },
  { id: 'projects', fa: 'پروژهها', en: 'Projects' },
  { id: 'services', fa: 'خدمات', en: 'Services' },
  { id: 'gallery', fa: 'گالری', en: 'Gallery' },
  { id: 'media', fa: 'رسانهها', en: 'Media' },
  { id: 'partners', fa: 'شرکا', en: 'Partners' },
  { id: 'jobs', fa: 'استخدام', en: 'Careers' },
  { id: 'applications', fa: 'درخواستها', en: 'Applications' },
  { id: 'contacts', fa: 'پیامها', en: 'Messages' },
  { id: 'settings', fa: 'اطلاعات تماس شرکت', en: 'Company contact information' },
]

export default function AdminDashboard() {
  const [selected, setSelected] = useState('pages')
  const { language } = useLanguage()
  const fa = language === 'fa'
  const config = moduleConfigs[selected]

  return (
    <div className="flex min-h-screen bg-slate-100" dir={fa ? 'rtl' : 'ltr'}>
      <aside className="sticky top-0 h-screen w-72 shrink-0 overflow-y-auto bg-slate-900 p-6 text-white">
        <div className="mb-8 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Khorasani CMS</h1>
          <LanguageSwitcher />
        </div>
        <nav>
          {modules.map(module => (
            <button
              key={module.id}
              type="button"
              onClick={() => setSelected(module.id)}
              className={`mb-2 w-full rounded p-3 text-start transition ${selected === module.id ? 'bg-gold text-white' : 'bg-slate-800 hover:bg-slate-700'}`}
            >
              {module[language]}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-8">
        {selected === 'apartment-sales' ? (
          <ApartmentSalesModule key="apartment-sales" />
        ) : selected === 'homepage' ? (
          <HomeModule key="homepage" />
        ) : selected === 'pages' ? (
          <PagesModule />
        ) : selected === 'news' ? (
          <NewsModule />
        ) : selected === 'settings' ? (
          <ContactInformationModule />
        ) : config ? (
          <GenericModule key={selected} config={config} />
        ) : null}
      </main>
    </div>
  )
}
