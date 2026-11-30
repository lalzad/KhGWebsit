import { useEffect } from 'react'
import { useLanguage } from './useLanguage'
import { translate } from '../utils/i18n'

export function useDocumentMeta(title: string, description: string) {
  const { language } = useLanguage()
  useEffect(() => {
    document.title = `${translate(title, language)} | ${language === 'fa' ? 'خراسانی گروپ' : 'Khorasani Group'}`
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', 'description')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', translate(description, language))
  }, [title, description, language])
}
