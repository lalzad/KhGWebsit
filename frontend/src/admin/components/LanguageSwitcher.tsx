import { useLanguage } from '../../hooks/useLanguage'
import { LANGUAGES, LANGUAGE_ENGLISH_NAMES, LANGUAGE_LABELS } from '../../utils/language'

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()
  return (
    <div className="flex gap-1 rounded-xl bg-slate-800 p-1" role="group" aria-label="Language">
      {LANGUAGES.map(code => (
        <button
          key={code}
          type="button"
          onClick={() => setLanguage(code)}
          aria-label={LANGUAGE_ENGLISH_NAMES[code]}
          aria-pressed={language === code}
          className={`rounded-lg px-3 py-2 text-xs font-bold transition ${language === code ? 'bg-gold text-white' : 'text-slate-300 hover:bg-slate-700'}`}
        >
          {LANGUAGE_LABELS[code]}
        </button>
      ))}
    </div>
  )
}
