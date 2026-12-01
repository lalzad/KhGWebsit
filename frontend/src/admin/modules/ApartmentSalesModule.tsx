import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Building2, Check, Eye, Pencil, Plus, RefreshCw, Trash2, Upload, X } from 'lucide-react'
import { getModule, removeModule, saveModule, updateModule, uploadFiles } from '../api'

type Building = { id: string; name: string; address: string; description: string; image: string; created_at: string }
type Apartment = { id: string; building_id: string; unit_number: string; floor: number | string; area: number | string; rooms: number | string; price: number | string; status: string; description: string; created_at: string }
type ImageRow = { id: string; apartment_id: string; image_url: string; created_at: string }
type Inquiry = { id: string; apartment_id: string | null; name: string; phone: string; message: string; is_read: boolean; created_at: string }

type BuildingForm = { name: string; address: string; description: string; image: string }
type ApartmentForm = { building_id: string; unit_number: string; floor: string; area: string; rooms: string; price: string; status: string; description: string; images: string[] }

type Tab = 'buildings' | 'apartments' | 'inquiries'

const EMPTY_BUILDING: BuildingForm = { name: '', address: '', description: '', image: '' }
const EMPTY_APARTMENT: ApartmentForm = { building_id: '', unit_number: '', floor: '', area: '', rooms: '', price: '', status: 'available', description: '', images: [] }

const STATUS_OPTIONS = [
  { value: 'available', label: 'موجود' },
  { value: 'reserved', label: 'رزرو شده' },
  { value: 'sold', label: 'فروخته شده' },
]

const STATUS_BADGES: Record<string, string> = {
  available: 'bg-emerald-600 text-white',
  reserved: 'bg-amber-400 text-slate-900',
  sold: 'bg-red-600 text-white',
}

function statusLabel(status: string) {
  return STATUS_OPTIONS.find(option => option.value === status)?.label || status || '—'
}

function brief(value: string, max = 120) {
  if (!value) return ''
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value
}

function numberLabel(value: number | string) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toLocaleString('fa-IR') : '۰'
}

function errorMessage(caught: unknown) {
  return caught instanceof Error && caught.message ? caught.message : 'درخواست ناموفق بود. دوباره تلاش کنید.'
}

const dateFormatter = new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })

function formatDate(value: string) {
  try {
    return value ? dateFormatter.format(new Date(value)) : '—'
  } catch {
    return '—'
  }
}

function FieldLabel({ children, required = false }: { children: string; required?: boolean }) {
  return (
    <span className="mb-1 block text-xs font-bold text-slate-700">
      {children}
      {required && <span className="mr-1 text-red-500">*</span>}
    </span>
  )
}

function TextInput({ label, value, onChange, placeholder, required = false, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; required?: boolean; type?: string }) {
  return (
    <label className="block">
      <FieldLabel required={required}>{label}</FieldLabel>
      <input
        className="w-full border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-gold"
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={event => onChange(event.target.value)}
      />
    </label>
  )
}

function TextAreaField({ label, value, onChange, placeholder, rows = 4 }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; rows?: number }) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <textarea
        className="w-full resize-y border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-gold"
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={event => onChange(event.target.value)}
      />
    </label>
  )
}

function SelectField({ label, value, onChange, options, required = false, placeholder }: { label: string; value: string; onChange: (value: string) => void; options: Array<{ value: string; label: string }>; required?: boolean; placeholder?: string }) {
  return (
    <label className="block">
      <FieldLabel required={required}>{label}</FieldLabel>
      <select className="w-full border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-gold" value={value} onChange={event => onChange(event.target.value)}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function ModalShell({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-4 py-10">
      <div className="w-full max-w-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button className="grid h-9 w-9 place-items-center border border-slate-200 text-slate-500 transition hover:border-red-300 hover:text-red-600" type="button" onClick={onClose} aria-label="بستن">
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

function EmptyBox({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-slate-300 bg-white p-10 text-center">
      <p className="text-sm text-slate-500">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export default function ApartmentSalesModule() {
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState<Tab>('buildings')
  const [buildings, setBuildings] = useState<Building[]>([])
  const [apartments, setApartments] = useState<Apartment[]>([])
  const [images, setImages] = useState<ImageRow[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [buildingEditor, setBuildingEditor] = useState<{ id: string | null; form: BuildingForm } | null>(null)
  const [apartmentEditor, setApartmentEditor] = useState<{ id: string | null; form: ApartmentForm } | null>(null)
  const [inquiryViewer, setInquiryViewer] = useState<Inquiry | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{ kind: 'building' | 'apartment' | 'inquiry'; id: string; label: string } | null>(null)
  const [buildingFilter, setBuildingFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [uploadKey, setUploadKey] = useState('')

  function fetchAll() {
    return Promise.all([
      getModule<Building>('apartment_buildings'),
      getModule<Apartment>('apartments'),
      getModule<ImageRow>('apartment_images'),
      getModule<Inquiry>('apartment_inquiries'),
    ]).then(([buildingRows, apartmentRows, imageRows, inquiryRows]) => {
      setBuildings(buildingRows)
      setApartments(apartmentRows)
      setImages(imageRows)
      setInquiries(inquiryRows)
      setError('')
    })
  }

  function loadAll() {
    return fetchAll()
      .catch(caught => setError(errorMessage(caught)))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    fetchAll()
      .catch(caught => {
        if (active) setError(errorMessage(caught))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const stats = useMemo(() => {
    const available = apartments.filter(record => record.status === 'available').length
    const reserved = apartments.filter(record => record.status === 'reserved').length
    const sold = apartments.filter(record => record.status === 'sold').length
    return [
      { label: 'کل ساختمان‌ها', value: buildings.length },
      { label: 'کل واحدها', value: apartments.length },
      { label: 'واحدهای موجود', value: available },
      { label: 'واحدهای رزرو شده', value: reserved },
      { label: 'واحدهای فروخته شده', value: sold },
      { label: 'درخواست‌ها', value: inquiries.length },
    ]
  }, [buildings, apartments, inquiries])

  const unreadInquiries = inquiries.filter(record => !record.is_read).length
  const filteredApartments = apartments.filter(record => (!buildingFilter || record.building_id === buildingFilter) && (!statusFilter || record.status === statusFilter))

  function buildingName(buildingId: string) {
    return buildings.find(record => record.id === buildingId)?.name || '—'
  }

  function buildingStats(buildingId: string) {
    const rows = apartments.filter(record => record.building_id === buildingId)
    return { total: rows.length, available: rows.filter(record => record.status === 'available').length }
  }

  function startNotice(message: string) {
    setNotice(message)
    setError('')
  }

  async function uploadOne(file: File) {
    const result = await uploadFiles([file])
    if (!result.files.length) throw new Error('بارگذاری تصویر ناموفق بود.')
    return result.files[0]
  }

  async function saveBuilding() {
    if (!buildingEditor) return
    const form = buildingEditor.form
    if (!form.name.trim()) {
      setError('نام ساختمان الزامی است.')
      return
    }
    setBusy(true)
    try {
      const payload = { name: form.name.trim(), address: form.address.trim(), description: form.description.trim(), image: form.image.trim() }
      if (buildingEditor.id) await updateModule('apartment_buildings', buildingEditor.id, payload)
      else await saveModule('apartment_buildings', payload)
      setBuildingEditor(null)
      startNotice('اطلاعات ساختمان ذخیره شد.')
      await loadAll()
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  async function saveApartment() {
    if (!apartmentEditor) return
    const form = apartmentEditor.form
    if (!form.building_id) {
      setError('انتخاب ساختمان الزامی است.')
      return
    }
    if (!form.unit_number.trim()) {
      setError('شماره واحد الزامی است.')
      return
    }
    setBusy(true)
    try {
      const payload = {
        building_id: form.building_id,
        unit_number: form.unit_number.trim(),
        floor: Number(form.floor) || 0,
        area: Number(form.area) || 0,
        rooms: Number(form.rooms) || 0,
        price: Number(form.price) || 0,
        status: form.status,
        description: form.description.trim(),
      }
      let apartmentId = apartmentEditor.id
      if (apartmentId) await updateModule('apartments', apartmentId, payload)
      else {
        const created = await saveModule<Apartment>('apartments', payload)
        apartmentId = created.id
      }
      const existingRows = images.filter(row => row.apartment_id === apartmentId)
      for (const row of existingRows) {
        if (!form.images.includes(row.image_url)) await removeModule('apartment_images', row.id)
      }
      for (const url of form.images) {
        if (!existingRows.some(row => row.image_url === url)) await saveModule('apartment_images', { apartment_id: apartmentId, image_url: url })
      }
      setApartmentEditor(null)
      startNotice('اطلاعات واحد ذخیره شد.')
      await loadAll()
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  async function performDelete() {
    if (!confirmDelete) return
    setBusy(true)
    try {
      if (confirmDelete.kind === 'building') await removeModule('apartment_buildings', confirmDelete.id)
      if (confirmDelete.kind === 'apartment') {
        await removeModule('apartments', confirmDelete.id)
        setImages(previous => previous.filter(row => row.apartment_id !== confirmDelete.id))
      }
      if (confirmDelete.kind === 'inquiry') await removeModule('apartment_inquiries', confirmDelete.id)
      setConfirmDelete(null)
      startNotice('رکورد موردنظر حذف شد.')
      await loadAll()
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  async function toggleInquiry(inquiry: Inquiry) {
    setBusy(true)
    try {
      await updateModule('apartment_inquiries', inquiry.id, { is_read: !inquiry.is_read })
      startNotice(inquiry.is_read ? 'درخواست به‌عنوان بررسی‌نشده علامت خورد.' : 'درخواست به‌عنوان بررسی‌شده علامت خورد.')
      await loadAll()
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setBusy(false)
    }
  }

  function openBuildingEditor(record?: Building) {
    setError('')
    setNotice('')
    if (record) setBuildingEditor({ id: record.id, form: { name: record.name, address: record.address || '', description: record.description || '', image: record.image || '' } })
    else setBuildingEditor({ id: null, form: { ...EMPTY_BUILDING } })
  }

  function openApartmentEditor(record?: Apartment) {
    setError('')
    setNotice('')
    if (record) {
      setApartmentEditor({
        id: record.id,
        form: {
          building_id: record.building_id,
          unit_number: record.unit_number || '',
          floor: String(record.floor ?? ''),
          area: String(record.area ?? ''),
          rooms: String(record.rooms ?? ''),
          price: String(record.price ?? ''),
          status: record.status || 'available',
          description: record.description || '',
          images: images.filter(row => row.apartment_id === record.id).map(row => row.image_url),
        },
      })
    } else {
      setApartmentEditor({ id: null, form: { ...EMPTY_APARTMENT, building_id: buildingFilter || buildings[0]?.id || '' } })
    }
  }

  const tabs: Array<{ id: Tab; label: string; count: number }> = [
    { id: 'buildings', label: 'ساختمان‌ها', count: buildings.length },
    { id: 'apartments', label: 'واحدها', count: apartments.length },
    { id: 'inquiries', label: 'درخواست‌ها', count: inquiries.length },
  ]

  if (loading) {
    return (
      <div className="grid min-h-[50vh] place-items-center text-sm text-slate-500" dir="rtl">
        در حال دریافت اطلاعات فروشات...
      </div>
    )
  }

  return (
    <div dir="rtl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-gold">مدیریت فروش</span>
          <h2 className="mt-2 flex items-center gap-3 text-3xl font-bold text-slate-900">
            <Building2 className="text-gold" size={26} />
            فروشات
          </h2>
          <p className="mt-2 text-sm text-slate-500">ساختمان‌ها، واحد‌ها و درخواست‌های مشتریان را مدیریت کنید.</p>
        </div>
        <button className="flex items-center gap-2 border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:border-gold hover:text-gold disabled:opacity-60" type="button" disabled={busy} onClick={() => void loadAll()}>
          <RefreshCw size={14} />
          به‌روزرسانی
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map(stat => (
          <div className="border border-slate-200 bg-white p-4" key={stat.label}>
            <span className="block text-[11px] text-slate-400">{stat.label}</span>
            <strong className="mt-1 block text-2xl font-bold text-slate-900">{numberLabel(stat.value)}</strong>
          </div>
        ))}
      </div>

      {error && <div className="mb-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {notice && <div className="mb-4 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200">
        {tabs.map(item => (
          <button
            className={`-mb-px border-b-2 px-4 py-3 text-sm font-bold transition ${tab === item.id ? 'border-gold text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id)
              setError('')
              setNotice('')
            }}
          >
            {item.label}
            <span className="mr-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{numberLabel(item.count)}</span>
          </button>
        ))}
      </div>

      {tab === 'buildings' && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">ساختمان‌ها</h3>
            <button className="flex items-center gap-2 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-gold hover:text-slate-900" type="button" onClick={() => openBuildingEditor()}>
              <Plus size={14} />
              ساختمان جدید
            </button>
          </div>
          {buildings.length === 0 ? (
            <EmptyBox text="هنوز ساختمانی ثبت نشده است." action={<button className="border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-gold" type="button" onClick={() => openBuildingEditor()}>افزودن ساختمان</button>} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {buildings.map(record => {
                const counts = buildingStats(record.id)
                return (
                  <article className="flex flex-col overflow-hidden border border-slate-200 bg-white" key={record.id}>
                    <div className="h-36 bg-slate-100">
                      {record.image ? (
                        <img className="h-full w-full object-cover" src={record.image} alt={record.name} loading="lazy" />
                      ) : (
                        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-slate-800 to-slate-500">
                          <span className="font-bold text-gold">{record.name.slice(0, 2).toUpperCase()}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-bold text-slate-900">{record.name}</h4>
                        <div className="flex shrink-0 gap-1">
                          <button className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 transition hover:border-gold hover:text-gold" type="button" title="ویرایش" onClick={() => openBuildingEditor(record)}>
                            <Pencil size={13} />
                          </button>
                          <button className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 transition hover:border-red-300 hover:text-red-600" type="button" title="حذف" onClick={() => setConfirmDelete({ kind: 'building', id: record.id, label: `ساختمان «${record.name}»` })}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      {record.address && <p className="mt-1 text-xs text-slate-500">{record.address}</p>}
                      {record.description && <p className="mt-2 text-sm leading-6 text-slate-600">{brief(record.description)}</p>}
                      <div className="mt-auto flex gap-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                        <span>کل واحدها: <strong className="text-slate-800">{numberLabel(counts.total)}</strong></span>
                        <span>موجود: <strong className="text-emerald-600">{numberLabel(counts.available)}</strong></span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'apartments' && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-lg font-bold text-slate-900">واحدها</h3>
              <select className="border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-gold" value={buildingFilter} onChange={event => setBuildingFilter(event.target.value)}>
                <option value="">همه ساختمان‌ها</option>
                {buildings.map(record => (
                  <option key={record.id} value={record.id}>
                    {record.name}
                  </option>
                ))}
              </select>
              <select className="border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-gold" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
                <option value="">همه وضعیت‌ها</option>
                {STATUS_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <button className="flex items-center gap-2 bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-gold hover:text-slate-900 disabled:opacity-50" type="button" disabled={buildings.length === 0} title={buildings.length === 0 ? 'ابتدا یک ساختمان ثبت کنید' : undefined} onClick={() => openApartmentEditor()}>
              <Plus size={14} />
              واحد جدید
            </button>
          </div>
          {buildings.length === 0 ? (
            <EmptyBox text="برای افزودن واحد، ابتدا یک ساختمان ثبت کنید." />
          ) : filteredApartments.length === 0 ? (
            <EmptyBox text="واحدی با این فیلتر پیدا نشد." action={<button className="border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-gold" type="button" onClick={() => openApartmentEditor()}>افزودن واحد</button>} />
          ) : (
            <div className="overflow-x-auto border border-slate-200 bg-white">
              <table className="w-full min-w-[860px] text-right text-sm">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-bold">ساختمان</th>
                    <th className="px-4 py-3 font-bold">شماره واحد</th>
                    <th className="px-4 py-3 font-bold">طبقه</th>
                    <th className="px-4 py-3 font-bold">مساحت</th>
                    <th className="px-4 py-3 font-bold">تعداد اتاق</th>
                    <th className="px-4 py-3 font-bold">قیمت</th>
                    <th className="px-4 py-3 font-bold">وضعیت</th>
                    <th className="px-4 py-3 font-bold">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApartments.map(record => (
                    <tr key={record.id}>
                      <td className="px-4 py-3 text-slate-700">{buildingName(record.building_id)}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{record.unit_number}</td>
                      <td className="px-4 py-3 text-slate-600">{numberLabel(record.floor)}</td>
                      <td className="px-4 py-3 text-slate-600">{numberLabel(record.area)}</td>
                      <td className="px-4 py-3 text-slate-600">{numberLabel(record.rooms)}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{numberLabel(record.price)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_BADGES[record.status] || 'bg-slate-200 text-slate-700'}`}>{statusLabel(record.status)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 transition hover:border-gold hover:text-gold" type="button" title="ویرایش" onClick={() => openApartmentEditor(record)}>
                            <Pencil size={13} />
                          </button>
                          <button className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 transition hover:border-red-300 hover:text-red-600" type="button" title="حذف" onClick={() => setConfirmDelete({ kind: 'apartment', id: record.id, label: `واحد «${record.unit_number}»` })}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === 'inquiries' && (
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900">درخواست‌ها</h3>
            <span className="text-xs text-slate-500">بررسی‌نشده: {numberLabel(unreadInquiries)}</span>
          </div>
          {inquiries.length === 0 ? (
            <EmptyBox text="هنوز درخواستی از مشتریان ثبت نشده است." />
          ) : (
            <div className="grid gap-4">
              {inquiries.map(record => {
                const apartment = apartments.find(item => item.id === record.apartment_id)
                return (
                  <article className={`border bg-white p-4 ${record.is_read ? 'border-slate-200' : 'border-gold'}`} key={record.id}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <strong className="text-sm text-slate-900">{record.name}</strong>
                          <span className="text-xs text-slate-500" dir="ltr">{record.phone}</span>
                          {record.is_read ? (
                            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <Check size={11} />
                              بررسی شده
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">جدید</span>
                          )}
                          <span className="text-[11px] text-slate-400">{formatDate(record.created_at)}</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{brief(record.message, 160)}</p>
                        <p className="mt-2 text-[11px] text-slate-400">
                          {apartment ? `واحد ${apartment.unit_number} — ${buildingName(apartment.building_id)}` : 'واحد حذف شده'}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 transition hover:border-gold hover:text-gold" type="button" title="مشاهده" onClick={() => setInquiryViewer(record)}>
                          <Eye size={13} />
                        </button>
                        <button className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 transition hover:border-emerald-300 hover:text-emerald-600" type="button" title="علامت‌گذاری به عنوان بررسی شده" disabled={busy} onClick={() => void toggleInquiry(record)}>
                          <Check size={13} />
                        </button>
                        <button className="grid h-8 w-8 place-items-center border border-slate-200 text-slate-500 transition hover:border-red-300 hover:text-red-600" type="button" title="حذف" onClick={() => setConfirmDelete({ kind: 'inquiry', id: record.id, label: `درخواست «${record.name}»` })}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {buildingEditor && (
        <ModalShell title={buildingEditor.id ? 'ویرایش ساختمان' : 'ساختمان جدید'} onClose={() => setBuildingEditor(null)}>
          <form
            className="grid gap-4"
            onSubmit={(event: FormEvent) => {
              event.preventDefault()
              void saveBuilding()
            }}
          >
            <TextInput label="نام ساختمان" required value={buildingEditor.form.name} onChange={value => setBuildingEditor(previous => (previous ? { ...previous, form: { ...previous.form, name: value } } : previous))} placeholder="مثال: برج مهرگان" />
            <TextInput label="آدرس" value={buildingEditor.form.address} onChange={value => setBuildingEditor(previous => (previous ? { ...previous, form: { ...previous.form, address: value } } : previous))} placeholder="آدرس ساختمان" />
            <TextAreaField label="توضیحات" value={buildingEditor.form.description} onChange={value => setBuildingEditor(previous => (previous ? { ...previous, form: { ...previous.form, description: value } } : previous))} placeholder="توضیحات کوتاه درباره ساختمان" />
            <div>
              <FieldLabel>عکس</FieldLabel>
              <div className="flex flex-wrap items-center gap-3">
                {buildingEditor.form.image && (
                  <div className="relative h-24 w-40 overflow-hidden border border-slate-200">
                    <img className="h-full w-full object-cover" src={buildingEditor.form.image} alt="عکس ساختمان" />
                    <button className="absolute left-1 top-1 grid h-6 w-6 place-items-center bg-white/90 text-red-600" type="button" title="حذف عکس" onClick={() => setBuildingEditor(previous => (previous ? { ...previous, form: { ...previous.form, image: '' } } : previous))}>
                      <X size={12} />
                    </button>
                  </div>
                )}
                <label className={`flex cursor-pointer items-center gap-2 border border-dashed border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:border-gold ${uploadKey === 'building' ? 'opacity-60' : ''}`}>
                  <Upload size={14} />
                  {uploadKey === 'building' ? 'در حال بارگذاری...' : buildingEditor.form.image ? 'تعویض عکس' : 'بارگذاری عکس'}
                  <input
                    className="hidden"
                    type="file"
                    accept="image/*"
                    disabled={uploadKey === 'building'}
                    onChange={event => {
                      const file = event.target.files?.[0]
                      event.target.value = ''
                      if (!file) return
                      setUploadKey('building')
                      setError('')
                      void uploadOne(file)
                        .then(url => setBuildingEditor(previous => (previous ? { ...previous, form: { ...previous.form, image: url } } : previous)))
                        .catch(caught => setError(errorMessage(caught)))
                        .finally(() => setUploadKey(''))
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button className="border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-600 transition hover:border-slate-400" type="button" onClick={() => setBuildingEditor(null)}>
                انصراف
              </button>
              <button className="bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-gold hover:text-slate-900 disabled:opacity-60" type="submit" disabled={busy}>
                {busy ? 'در حال ذخیره...' : 'ذخیره'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {apartmentEditor && (
        <ModalShell title={apartmentEditor.id ? 'ویرایش واحد' : 'واحد جدید'} onClose={() => setApartmentEditor(null)}>
          <form
            className="grid gap-4"
            onSubmit={(event: FormEvent) => {
              event.preventDefault()
              void saveApartment()
            }}
          >
            <SelectField label="ساختمان" required value={apartmentEditor.form.building_id} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, building_id: value } } : previous))} options={buildings.map(record => ({ value: record.id, label: record.name }))} placeholder="انتخاب ساختمان" />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="شماره واحد" required value={apartmentEditor.form.unit_number} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, unit_number: value } } : previous))} placeholder="مثال: ۱۲ یا A4" />
              <SelectField label="وضعیت" value={apartmentEditor.form.status} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, status: value } } : previous))} options={STATUS_OPTIONS} />
              <TextInput label="طبقه" type="number" value={apartmentEditor.form.floor} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, floor: value } } : previous))} placeholder="مثال: 3" />
              <TextInput label="مساحت" type="number" value={apartmentEditor.form.area} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, area: value } } : previous))} placeholder="مثال: 85" />
              <TextInput label="تعداد اتاق" type="number" value={apartmentEditor.form.rooms} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, rooms: value } } : previous))} placeholder="مثال: 3" />
              <TextInput label="قیمت" type="number" value={apartmentEditor.form.price} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, price: value } } : previous))} placeholder="مثال: 2500000" />
            </div>
            <TextAreaField label="توضیحات" value={apartmentEditor.form.description} onChange={value => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, description: value } } : previous))} placeholder="توضیحات واحد" />
            <div>
              <FieldLabel>تصاویر</FieldLabel>
              <div className="flex flex-wrap gap-3">
                {apartmentEditor.form.images.map((url, index) => (
                  <div className="relative h-24 w-28 overflow-hidden border border-slate-200" key={`${url}-${index}`}>
                    <img className="h-full w-full object-cover" src={url} alt={`تصویر ${index + 1}`} />
                    <button className="absolute left-1 top-1 grid h-6 w-6 place-items-center bg-white/90 text-red-600" type="button" title="حذف تصویر" onClick={() => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, images: previous.form.images.filter((_, itemIndex) => itemIndex !== index) } } : previous))}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
                <label className={`grid h-24 w-28 cursor-pointer place-items-center border border-dashed border-slate-300 text-center text-[11px] font-bold text-slate-500 transition hover:border-gold ${uploadKey === 'apartment' ? 'opacity-60' : ''}`}>
                  <span className="flex flex-col items-center gap-1">
                    <Upload size={16} />
                    {uploadKey === 'apartment' ? '...' : 'افزودن تصویر'}
                  </span>
                  <input
                    className="hidden"
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadKey === 'apartment'}
                    onChange={event => {
                      const files = event.target.files
                      event.target.value = ''
                      if (!files?.length) return
                      setUploadKey('apartment')
                      setError('')
                      void uploadFiles(Array.from(files))
                        .then(result => setApartmentEditor(previous => (previous ? { ...previous, form: { ...previous.form, images: [...previous.form.images, ...result.files] } } : previous)))
                        .catch(caught => setError(errorMessage(caught)))
                        .finally(() => setUploadKey(''))
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button className="border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-600 transition hover:border-slate-400" type="button" onClick={() => setApartmentEditor(null)}>
                انصراف
              </button>
              <button className="bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-gold hover:text-slate-900 disabled:opacity-60" type="submit" disabled={busy}>
                {busy ? 'در حال ذخیره...' : 'ذخیره'}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {inquiryViewer && (
        <ModalShell title="جزئیات درخواست" onClose={() => setInquiryViewer(null)}>
          <dl className="grid gap-4 text-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="font-bold text-slate-500">نام</dt>
              <dd className="text-slate-900">{inquiryViewer.name}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="font-bold text-slate-500">شماره تماس</dt>
              <dd className="text-slate-900" dir="ltr">{inquiryViewer.phone}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="font-bold text-slate-500">تاریخ</dt>
              <dd className="text-slate-900">{formatDate(inquiryViewer.created_at)}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <dt className="font-bold text-slate-500">واحد</dt>
              <dd className="text-slate-900">
                {(() => {
                  const apartment = apartments.find(item => item.id === inquiryViewer.apartment_id)
                  return apartment ? `واحد ${apartment.unit_number} — ${buildingName(apartment.building_id)}` : 'واحد حذف شده'
                })()}
              </dd>
            </div>
            <div>
              <dt className="font-bold text-slate-500">پیام</dt>
              <dd className="mt-2 whitespace-pre-wrap rounded border border-slate-100 bg-slate-50 p-4 leading-7 text-slate-700">{inquiryViewer.message}</dd>
            </div>
          </dl>
          <div className="mt-5 flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button className="border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-600 transition hover:border-slate-400" type="button" onClick={() => setInquiryViewer(null)}>
              بستن
            </button>
            <button className="flex items-center gap-2 bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-gold hover:text-slate-900 disabled:opacity-60" type="button" disabled={busy} onClick={() => {
              const viewer = inquiryViewer
              setInquiryViewer(null)
              void toggleInquiry(viewer)
            }}>
              <Check size={14} />
              {inquiryViewer.is_read ? 'علامت به عنوان بررسی‌نشده' : 'علامت‌گذاری به عنوان بررسی شده'}
            </button>
          </div>
        </ModalShell>
      )}

      {confirmDelete && (
        <ModalShell title="حذف رکورد" onClose={() => setConfirmDelete(null)}>
          <p className="text-sm leading-7 text-slate-600">
            آیا از حذف {confirmDelete.label} مطمئن هستید؟ این عمل قابل بازگشت نیست و واحدهای مرتبط (در صورت وجود) نیز حذف می‌شوند.
          </p>
          <div className="mt-5 flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button className="border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-600 transition hover:border-slate-400" type="button" onClick={() => setConfirmDelete(null)}>
              انصراف
            </button>
            <button className="flex items-center gap-2 bg-red-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-60" type="button" disabled={busy} onClick={() => void performDelete()}>
              <Trash2 size={14} />
              {busy ? 'در حال حذف...' : 'حذف'}
            </button>
          </div>
        </ModalShell>
      )}
    </div>
  )
}
