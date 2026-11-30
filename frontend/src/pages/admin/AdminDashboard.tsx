import { useState } from 'react'

const modules = [
  { id: 'pages', title: 'مدیریت صفحات' },
  { id: 'news', title: 'اخبار' },
  { id: 'projects', title: 'پروژه ها' },
  { id: 'services', title: 'خدمات' },
  { id: 'gallery', title: 'گالری' },
  { id: 'media', title: 'رسانه ها' },
  { id: 'partners', title: 'شرکا' },
  { id: 'jobs', title: 'استخدام' },
  { id: 'contacts', title: 'پیام ها' },
  { id: 'settings', title: 'تنظیمات سایت' },
]

export default function AdminDashboard() {
  const [selected, setSelected] = useState('news')

  return (
    <div className="min-h-screen bg-slate-100 flex">

      <aside className="w-72 bg-slate-900 text-white p-6">

        <h1 className="text-2xl font-bold mb-8">
          Khorasani CMS
        </h1>

        {modules.map(module => (
          <button
            key={module.id}
            onClick={() => setSelected(module.id)}
            className="w-full text-right p-3 mb-2 rounded bg-slate-800 hover:bg-slate-700"
          >
            {module.title}
          </button>
        ))}

      </aside>

      <main className="flex-1 p-8">

        <h2 className="text-3xl font-bold mb-6">
          {modules.find(x => x.id === selected)?.title}
        </h2>

        <div className="bg-white rounded-xl shadow p-6">

          <p>
            ماژول فعال:
            {' '}
            {selected}
          </p>

        </div>

      </main>

    </div>
  )
}
