export type ContentLanguage = 'fa' | 'en'

export const CONTENT_LANGUAGES: readonly ContentLanguage[] = ['fa', 'en']

export function isContentLanguage(value: unknown): value is ContentLanguage {
  return value === 'fa' || value === 'en'
}

export function normalizeLanguage(value: unknown): ContentLanguage {
  if (isContentLanguage(value)) return value
  const normalized = String(value ?? '').trim().toLowerCase()
  return normalized === 'en' || normalized === 'english' ? 'en' : 'fa'
}
