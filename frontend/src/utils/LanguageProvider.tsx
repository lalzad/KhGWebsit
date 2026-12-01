import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { LanguageContext, type Language } from '../hooks/useLanguage'
import { applyLanguageToDocument, getInitialLanguage, normalizeLanguage } from './language'
import { translateDom } from './i18n'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState(getInitialLanguage)
  const setLanguage = (next: Language) => {
    const active = normalizeLanguage(next)
    if (active === language) return
    try { localStorage.setItem('site-language', active) } catch { return }
    setLanguageState(active)
  }
  useEffect(() => {
    applyLanguageToDocument(language)
    const observer = new MutationObserver(() => translateDom(language))
    observer.observe(document.body, { childList: true, subtree: true, characterData: true })
    translateDom(language)
    return () => observer.disconnect()
  }, [language])
  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>
}
