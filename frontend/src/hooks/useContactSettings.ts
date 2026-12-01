import { useEffect, useState } from 'react'

import type { Language } from './useLanguage'

export type ContactInformation = {
  hero_title_fa: string
  hero_title_en: string
  hero_subtitle_fa: string
  hero_subtitle_en: string
  google_maps_url: string
  contact_section_title_fa: string
  contact_section_title_en: string
  address_fa: string
  address_en: string
  phone_1: string
  phone_2: string
  whatsapp: string
  email: string
  working_hours_fa: string
  working_hours_en: string
  contact_hero_image_url: string
  office_image_url: string
  latitude: string
  longitude: string
}

export const emptyContactInformation: ContactInformation = {
  hero_title_fa: '',
  hero_title_en: '',
  hero_subtitle_fa: '',
  hero_subtitle_en: '',
  google_maps_url: '',
  contact_section_title_fa: '',
  contact_section_title_en: '',
  address_fa: '',
  address_en: '',
  phone_1: '',
  phone_2: '',
  whatsapp: '',
  email: '',
  working_hours_fa: '',
  working_hours_en: '',
  contact_hero_image_url: '',
  office_image_url: '',
  latitude: '',
  longitude: '',
}

export const CONTACT_SETTINGS_KEY = 'contact'

const API = import.meta.env.VITE_API_URL || '/api'

export function contactFromValue(value: unknown): ContactInformation | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  const result = { ...emptyContactInformation }
  Object.keys(result).forEach(key => {
    result[key as keyof ContactInformation] = String(raw[key] ?? '')
  })
  if (!result.phone_1) result.phone_1 = String(raw.phone ?? '')
  if (!result.address_fa) result.address_fa = String(raw.address ?? '')
  if (!result.whatsapp) result.whatsapp = String(raw.whatsapp ?? '')
  if (!result.email) result.email = String(raw.email ?? '')
  return result
}

export async function fetchContactInformation(): Promise<ContactInformation | null> {
  try {
    const response = await fetch(`${API}/settings/public`)
    if (!response.ok) return null
    const records = (await response.json()) as Array<{ key: string; value: unknown }>
    const record = records.find(entry => entry.key === CONTACT_SETTINGS_KEY)
    return record ? contactFromValue(record.value) : null
  } catch {
    return null
  }
}

export function useContactInformation() {
  const [contact, setContact] = useState<ContactInformation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = () => {
      fetchContactInformation().then(value => {
        if (!active) return
        setContact(value)
        setLoading(false)
      })
    }
    load()
    window.addEventListener('contact-settings-updated', load)
    window.addEventListener('focus', load)
    return () => {
      active = false
      window.removeEventListener('contact-settings-updated', load)
      window.removeEventListener('focus', load)
    }
  }, [])

  return { contact, loading }
}

export function contactText(contact: ContactInformation | null, base: string, language: Language) {
  if (!contact) return ''
  const values = contact as unknown as Record<string, string | undefined>
  return values[`${base}_${language}`] || values[`${base}_fa`] || values[`${base}_en`] || ''
}

export function mapsLink(contact: ContactInformation | null) {
  if (!contact) return ''
  if (contact.google_maps_url) return contact.google_maps_url
  if (contact.latitude && contact.longitude) return `https://www.google.com/maps?q=${contact.latitude},${contact.longitude}`
  return ''
}

export function mapsEmbed(contact: ContactInformation | null) {
  if (!contact) return ''
  if (contact.latitude && contact.longitude) {
    return `https://www.google.com/maps?q=${contact.latitude},${contact.longitude}&output=embed`
  }
  return ''
}

export function telHref(value: string) {
  return `tel:${value.replace(/[^\d+]/g, '')}`
}

export function whatsappHref(value: string) {
  const digits = value.replace(/[^\d]/g, '')
  return digits ? `https://wa.me/${digits}` : ''
}
