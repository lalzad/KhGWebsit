import { useEffect, useState } from 'react'

type NewsItem = {
  id: string
  title: string
  status: string
  published_at?: string
}

export default function NewsModule() {
  const [items, setItems] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/modules/news', {
      credentials: 'include'
    })
      .then(r => r.json())
      .then(data => {
        setItems(data || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return <div>در حال بارگذاری اخبار...</div>
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">
        مدیریت اخبار
      </h2>

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-3">عنوان</th>
            <th className="p-3">وضعیت</th>
          </tr>
        </thead>

        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td className="border p-3">{item.title}</td>
              <td className="border p-3">{item.status}</td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  )
}
