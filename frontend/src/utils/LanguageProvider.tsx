import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { LanguageContext, type Language } from '../hooks/useLanguage'
import { translateDom } from './i18n'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language] = useState<Language>(() => (localStorage.getItem('site-language') as Language) || 'fa')
  const setLanguage = (next: Language) => {
    if (next === language) return
    localStorage.setItem('site-language', next)
    window.location.reload()
  }
  useEffect(() => {
    document.documentElement.lang = language === 'fa' ? 'fa' : 'en'
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr'
    document.body.classList.toggle('persian-site', language === 'fa')
    const observer = new MutationObserver(() => translateDom(language))
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })
    translateDom(language)
    return () => observer.disconnect()
  }, [language])
  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>
}
