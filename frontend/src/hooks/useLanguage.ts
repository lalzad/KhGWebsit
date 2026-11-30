import { createContext, useContext } from 'react'

export type Language = 'en' | 'fa'
export const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void }>({ language: 'fa', setLanguage: () => undefined })
export function useLanguage() { return useContext(LanguageContext) }
