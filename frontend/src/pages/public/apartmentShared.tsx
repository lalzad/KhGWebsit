import type { ReactNode } from 'react'

export type NumericValue = number | string

export type ApartmentStatus = 'available' | 'reserved' | 'sold'

export type ApartmentImage = { id: string; image_url: string }

export type ApartmentRecord = {
  id: string
  building_id: string
  unit_number: string
  floor: NumericValue
  area: NumericValue
  rooms: NumericValue
  price: NumericValue
  status: ApartmentStatus
  description: string
  created_at?: string
  images?: ApartmentImage[]
}

export type BuildingRecord = {
  id: string
  name: string
  address: string
  description: string
  image: string
  created_at?: string
  total_apartments?: NumericValue
  available_apartments?: NumericValue
  apartments?: ApartmentRecord[]
}

export type ApartmentDetailRecord = ApartmentRecord & {
  building_name: string
  building_address: string
}

const STATUS_META: Record<string, { label: string; badge: string; dot: string }> = {
  available: { label: 'موجود', badge: 'bg-emerald-600 text-white', dot: 'bg-white' },
  reserved: { label: 'رزرو شده', badge: 'bg-amber-400 text-navy', dot: 'bg-navy' },
  sold: { label: 'فروخته شده', badge: 'bg-red-600 text-white', dot: 'bg-white' },
}

export function statusMeta(status: string) {
  return STATUS_META[status] || { label: status || '—', badge: 'bg-slate-500 text-white', dot: 'bg-white' }
}

export function StatusBadge({ status }: { status: string }) {
  const meta = statusMeta(status)
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold ${meta.badge}`}>
      <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

export function formatFaNumber(value: NumericValue | null | undefined) {
  const number = Number(value)
  return Number.isFinite(number) ? number.toLocaleString('fa-IR') : '۰'
}

export function truncateText(value: string, max = 150) {
  if (!value) return ''
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value
}

export function InfoField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border border-slate-200 bg-white p-4">
      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</span>
      <strong className="mt-1 block text-sm font-bold text-navy">{value}</strong>
    </div>
  )
}
