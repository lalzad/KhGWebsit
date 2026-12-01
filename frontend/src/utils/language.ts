import type { Language } from '../hooks/useLanguage';

export const LANGUAGES: readonly Language[] = ['fa', 'en'];

export const LANGUAGE_LABELS: Record<Language, string> = {
  fa: 'فارسی',
  en: 'English',
};

export const LANGUAGE_ENGLISH_NAMES: Record<Language, string> = {
  fa: 'Persian',
  en: 'English',
};

export const LANGUAGE_DIRECTION: Record<Language, 'rtl' | 'ltr'> = {
  fa: 'rtl',
  en: 'ltr',
};

export function isLanguage(value: unknown): value is Language {
  return value === 'fa' || value === 'en';
}

export function normalizeLanguage(value: unknown): Language {
  if (isLanguage(value)) return value;
  const normalized = String(value ?? '').trim().toLowerCase();
  return normalized === 'en' || normalized === 'english' ? 'en' : 'fa';
}

export function getInitialLanguage(): Language {
  try {
    return normalizeLanguage(localStorage.getItem('site-language'));
  } catch {
    return 'fa';
  }
}

export function applyLanguageToDocument(language: Language) {
  const active = normalizeLanguage(language);
  document.documentElement.lang = active;
  document.documentElement.dir = LANGUAGE_DIRECTION[active];
  document.body.classList.toggle('persian-site', active === 'fa');
}
