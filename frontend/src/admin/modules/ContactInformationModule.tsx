import { useEffect, useState } from "react"
import {
  Check,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Phone,
  Save,
  UploadCloud,
} from "lucide-react"

import { getModule, saveModule, uploadFiles } from "../api"
import { useLanguage } from "../../hooks/useLanguage"
import {
  CONTACT_SETTINGS_KEY,
  contactFromValue,
  emptyContactInformation,
  type ContactInformation,
} from "../../hooks/useContactSettings"

const labels = {
  fa: {
    title: "اطلاعات تماس شرکت",
    description: "این بخش منبع واحد تمام اطلاعات تماس در سراسر وب‌سایت است. اطلاعات در تنظیمات سایت ذخیره می‌شود و پس از ذخیره در همه صفحات اعمال می‌گردد.",
    hero: "بخش هدر صفحه تماس",
    heroTitle: "عنوان هدر تماس (فارسی)",
    heroTitleEn: "عنوان هدر تماس (انگلیسی)",
    heroSubtitle: "زیرعنوان هدر تماس (فارسی)",
    heroSubtitleEn: "زیرعنوان هدر تماس (انگلیسی)",
    contactHeroImage: "تصویر هدر صفحه تماس",
    officeImage: "تصویر دفتر",
    details: "معلومات تماس",
    sectionTitle: "عنوان بخش تماس (فارسی)",
    sectionTitleEn: "عنوان بخش تماس (انگلیسی)",
    address: "آدرس (فارسی)",
    addressEn: "آدرس (انگلیسی)",
    phone1: "شماره تماس اول",
    phone2: "شماره تماس دوم",
    whatsapp: "واتس‌اپ",
    email: "ایمیل",
    hours: "ساعات کاری (فارسی)",
    hoursEn: "ساعات کاری (انگلیسی)",
    location: "موقعیت روی نقشه",
    mapsUrl: "لینک Google Maps",
    latitude: "عرض جغرافیایی (Latitude)",
    longitude: "طول جغرافیایی (Longitude)",
    save: "ذخیره تغییرات",
    saving: "در حال ذخیره...",
    loading: "در حال دریافت اطلاعات...",
    upload: "آپلود تصویر",
    uploading: "در حال آپلود...",
    saved: "تغییرات با موفقیت در تنظیمات ذخیره شد و در سراسر وب‌سایت اعمال می‌شود.",
    loadError: "دریافت اطلاعات تماس شرکت موفق نشد.",
    saveError: "ذخیره اطلاعات تماس شرکت موفق نشد.",
    uploadError: "آپلود تصویر موفق نشد.",
    openMap: "باز کردن در Google Maps",
    noMap: "برای نمایش نقشه، لینک یا مختصات را وارد کنید.",
  },
  en: {
    title: "Company Contact Information",
    description: "This is the single source of truth for all contact information across the website. It is stored in website settings and applies everywhere after saving.",
    hero: "Contact page hero",
    heroTitle: "Contact hero title (Persian)",
    heroTitleEn: "Contact hero title (English)",
    heroSubtitle: "Contact hero subtitle (Persian)",
    heroSubtitleEn: "Contact hero subtitle (English)",
    contactHeroImage: "Contact hero image",
    officeImage: "Office image",
    details: "Contact details",
    sectionTitle: "Contact section title (Persian)",
    sectionTitleEn: "Contact section title (English)",
    address: "Address (Persian)",
    addressEn: "Address (English)",
    phone1: "Phone 1",
    phone2: "Phone 2",
    whatsapp: "WhatsApp",
    email: "Email",
    hours: "Working hours (Persian)",
    hoursEn: "Working hours (English)",
    location: "Map location",
    mapsUrl: "Google Maps URL",
    latitude: "Latitude",
    longitude: "Longitude",
    save: "Save changes",
    saving: "Saving...",
    loading: "Loading contact information...",
    upload: "Upload image",
    uploading: "Uploading...",
    saved: "Changes saved to website settings and now apply across the website.",
    loadError: "Could not load company contact information.",
    saveError: "Could not save company contact information.",
    uploadError: "Could not upload the image.",
    openMap: "Open in Google Maps",
    noMap: "Add a map URL or coordinates to preview the map.",
  },
}

export function ContactInformationModule() {
  const { language } = useLanguage()
  const t = labels[language]
  const [form, setForm] = useState<ContactInformation>(emptyContactInformation)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadField, setUploadField] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  async function load() {
    setLoading(true)
    setError("")
    try {
      const rows = await getModule<{ key: string; value: unknown }>("settings")
      const record = rows.find(entry => entry.key === CONTACT_SETTINGS_KEY)
      const parsed = record ? contactFromValue(record.value) : null
      setForm(parsed ?? emptyContactInformation)
    } catch {
      setError(t.loadError)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function update<K extends keyof ContactInformation>(key: K, value: ContactInformation[K]) {
    setForm(previous => ({ ...previous, [key]: value }))
    setSuccess("")
  }

  async function upload(key: "contact_hero_image_url" | "office_image_url", files: FileList | null) {
    const file = files?.[0]
    if (!file) return
    setUploadField(key)
    setError("")
    try {
      const result = await uploadFiles([file])
      if (!result.files.length) throw new Error(t.uploadError)
      update(key, result.files[0])
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t.uploadError)
    } finally {
      setUploadField("")
    }
  }

  async function persist() {
    setSaving(true)
    setError("")
    setSuccess("")
    try {
      await saveModule("settings", { key: CONTACT_SETTINGS_KEY, value: { ...form } })
      window.dispatchEvent(new Event("contact-settings-updated"))
      setSuccess(t.saved)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t.saveError)
    } finally {
      setSaving(false)
    }
  }

  const controlClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal text-slate-800 outline-none transition focus:border-gold"
  const mapLink =
    form.google_maps_url ||
    (form.latitude && form.longitude ? `https://www.google.com/maps?q=${form.latitude},${form.longitude}` : "")
  const mapEmbed =
    form.latitude && form.longitude ? `https://www.google.com/maps?q=${form.latitude},${form.longitude}&output=embed` : ""

  function renderImage(key: "contact_hero_image_url" | "office_image_url", label: string) {
    return (
      <div>
        <span className="text-sm font-bold text-navy">{label}</span>
        <input
          value={form[key]}
          type="text"
          dir="ltr"
          aria-label={label}
          placeholder="/uploads/..."
          onChange={event => update(key, event.target.value)}
          className={controlClass}
        />
        {form[key] && <img src={form[key]} alt={label} className="mt-3 h-28 w-full rounded-xl object-cover" />}
        <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold transition hover:border-gold">
          <UploadCloud size={18} className="text-gold" />
          {uploadField === key ? t.uploading : t.upload}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={event => {
              const files = event.target.files
              event.target.value = ""
              void upload(key, files)
            }}
          />
        </label>
      </div>
    )
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-100 p-4 text-slate-800 md:p-8" dir={language === "fa" ? "rtl" : "ltr"}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-gold">KHORASANI CMS</span>
          <h1 className="mt-2 flex items-center gap-2 font-display text-3xl text-navy">
            <Phone className="h-7 w-7 text-gold" />
            {t.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">{t.description}</p>
        </div>
        <button
          type="button"
          onClick={() => void persist()}
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? t.saving : t.save}
        </button>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</div>}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700" role="status">
          <Check size={18} />
          {success}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">{t.loading}</div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-display text-xl text-navy">
              <ImageIcon size={20} className="text-gold" />
              {t.hero}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-bold text-navy">
                {t.heroTitle}
                <input value={form.hero_title_fa} dir="rtl" onChange={event => update("hero_title_fa", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.heroTitleEn}
                <input value={form.hero_title_en} dir="ltr" onChange={event => update("hero_title_en", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.heroSubtitle}
                <textarea value={form.hero_subtitle_fa} dir="rtl" rows={3} onChange={event => update("hero_subtitle_fa", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.heroSubtitleEn}
                <textarea value={form.hero_subtitle_en} dir="ltr" rows={3} onChange={event => update("hero_subtitle_en", event.target.value)} className={controlClass} />
              </label>
              {renderImage("contact_hero_image_url", t.contactHeroImage)}
              {renderImage("office_image_url", t.officeImage)}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-display text-xl text-navy">
              <Phone size={20} className="text-gold" />
              {t.details}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-bold text-navy">
                {t.sectionTitle}
                <input value={form.contact_section_title_fa} dir="rtl" onChange={event => update("contact_section_title_fa", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.sectionTitleEn}
                <input value={form.contact_section_title_en} dir="ltr" onChange={event => update("contact_section_title_en", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.address}
                <textarea value={form.address_fa} dir="rtl" rows={3} onChange={event => update("address_fa", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.addressEn}
                <textarea value={form.address_en} dir="ltr" rows={3} onChange={event => update("address_en", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.phone1}
                <input value={form.phone_1} dir="ltr" onChange={event => update("phone_1", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.phone2}
                <input value={form.phone_2} dir="ltr" onChange={event => update("phone_2", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.whatsapp}
                <input value={form.whatsapp} dir="ltr" onChange={event => update("whatsapp", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.email}
                <input value={form.email} type="email" dir="ltr" onChange={event => update("email", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.hours}
                <input value={form.working_hours_fa} dir="rtl" onChange={event => update("working_hours_fa", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.hoursEn}
                <input value={form.working_hours_en} dir="ltr" onChange={event => update("working_hours_en", event.target.value)} className={controlClass} />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 font-display text-xl text-navy">
              <MapPin size={20} className="text-gold" />
              {t.location}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-bold text-navy md:col-span-2">
                {t.mapsUrl}
                <input value={form.google_maps_url} dir="ltr" placeholder="https://maps.google.com/..." onChange={event => update("google_maps_url", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.latitude}
                <input value={form.latitude} dir="ltr" placeholder="34.5553" onChange={event => update("latitude", event.target.value)} className={controlClass} />
              </label>
              <label className="block text-sm font-bold text-navy">
                {t.longitude}
                <input value={form.longitude} dir="ltr" placeholder="69.2075" onChange={event => update("longitude", event.target.value)} className={controlClass} />
              </label>
            </div>
            <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
              {mapEmbed ? (
                <iframe className="h-64 w-full" src={mapEmbed} title={t.location} loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <div className="grid h-32 place-items-center bg-slate-50 text-sm text-slate-500">{t.noMap}</div>
              )}
            </div>
            {mapLink && (
              <a className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:underline" href={mapLink} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={16} />
                {t.openMap}
              </a>
            )}
          </section>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void persist()}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? t.saving : t.save}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ContactInformationModule
