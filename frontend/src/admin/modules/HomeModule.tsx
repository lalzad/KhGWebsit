import { useCallback, useEffect, useState } from "react"
import type { ReactNode } from "react"
import {
  BarChart3,
  Briefcase,
  Check,
  FileText,
  FolderKanban,
  Handshake,
  Home as HomeIcon,
  Image as ImageIcon,
  Layers,
  Pencil,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react"

import { getModule, removeModule, saveModule, updateModule, uploadFiles } from "../api"
import { useLanguage } from "../../hooks/useLanguage"

const HOMEPAGE_SETTINGS_KEY = "homepage"

const SETTINGS_KEYS = [
  "hero_eyebrow_fa", "hero_eyebrow_en",
  "hero_title_fa", "hero_title_en",
  "hero_description_fa", "hero_description_en",
  "hero_image_url",
  "hero_primary_btn_text_fa", "hero_primary_btn_text_en", "hero_primary_btn_url",
  "hero_secondary_btn_text_fa", "hero_secondary_btn_text_en", "hero_secondary_btn_url",
  "stats_years", "stats_projects", "stats_provinces", "stats_people",
  "stats_years_label_fa", "stats_years_label_en",
  "stats_projects_label_fa", "stats_projects_label_en",
  "stats_provinces_label_fa", "stats_provinces_label_en",
  "stats_people_label_fa", "stats_people_label_en",
  "about_eyebrow_fa", "about_eyebrow_en",
  "about_title_fa", "about_title_en",
  "about_description_fa", "about_description_en",
  "about_image_url",
  "services_eyebrow_fa", "services_eyebrow_en",
  "services_title_fa", "services_title_en",
  "services_description_fa", "services_description_en",
  "projects_eyebrow_fa", "projects_eyebrow_en",
  "projects_title_fa", "projects_title_en",
  "projects_description_fa", "projects_description_en",
  "partners_eyebrow_fa", "partners_eyebrow_en",
  "partners_title_fa", "partners_title_en",
  "partners_description_fa", "partners_description_en",
  "cta_eyebrow_fa", "cta_eyebrow_en",
  "cta_title_fa", "cta_title_en",
  "cta_description_fa", "cta_description_en",
  "cta_btn_text_fa", "cta_btn_text_en", "cta_btn_url",
] as const

type ServiceRecord = { id: string; title?: string; description?: string; image_url?: string; icon?: string; category?: string; sort_order?: number; is_published?: boolean; language?: string }
type ProjectRecord = { id: string; title?: string; slug?: string; description?: string; location?: string; category?: string; status?: string; progress?: number; image_url?: string; images?: unknown; is_published?: boolean; language?: string }
type PartnerRecord = { id: string; name?: string; description?: string; logo_url?: string; website?: string; category?: string; is_published?: boolean; language?: string }

type ServiceForm = { title: string; description: string; icon: string; image_url: string; category: string; sort_order: string; is_published: boolean; language: string }
type ProjectForm = { title: string; slug: string; description: string; location: string; category: string; status: string; progress: string; image_url: string; images: string[]; is_published: boolean; showOnHome: boolean; language: string }
type PartnerForm = { name: string; description: string; website: string; logo_url: string; category: string; is_published: boolean; language: string }

type DeleteTarget = { module: "services" | "projects" | "partners"; id: string; label: string }

type Option = { value: string; fa: string; en: string }

const statusOptions: Option[] = [
  { value: "در حال اجرا", fa: "در حال اجرا", en: "In progress" },
  { value: "تکمیل شده", fa: "تکمیل شده", en: "Completed" },
  { value: "برنامه ریزی", fa: "برنامه ریزی", en: "Planned" },
]

const projectCategoryOptions: Option[] = [
  { value: "ساختمان", fa: "ساختمان", en: "Construction" },
  { value: "زیرساخت", fa: "زیرساخت", en: "Infrastructure" },
  { value: "جادهسازی", fa: "جادهسازی", en: "Road construction" },
  { value: "معادن", fa: "معادن", en: "Mining" },
  { value: "عمومی", fa: "عمومی", en: "General" },
]

const serviceCategoryOptions: Option[] = [
  { value: "عمومی", fa: "عمومی", en: "General" },
  { value: "ساختمان", fa: "ساختمان", en: "Construction" },
  { value: "مشاوره", fa: "مشاوره", en: "Consulting" },
]

const partnerCategoryOptions: Option[] = [
  { value: "عمومی", fa: "عمومی", en: "General" },
  { value: "سازمان دولتی", fa: "سازمان دولتی", en: "Government" },
  { value: "شرکت خصوصی", fa: "شرکت خصوصی", en: "Private company" },
]

const languageOptions: Option[] = [
  { value: "fa", fa: "فارسی", en: "Persian" },
  { value: "en", fa: "انگلیسی", en: "English" },
]

const labels = {
  fa: {
    title: "صفحه اصلی",
    description: "مدیریت کامل بخشهای صفحه اصلی وبسایت. تغییرات پس از ذخیره بهصورت خودکار در صفحه اصلی اعمال میشوند.",
    save: "ذخیره تغییرات",
    saving: "در حال ذخیره...",
    loading: "در حال دریافت اطلاعات صفحه اصلی...",
    saved: "تغییرات با موفقیت ذخیره شد و در صفحه اصلی اعمال میشود.",
    loadError: "دریافت اطلاعات صفحه اصلی موفق نشد.",
    saveError: "ذخیره تغییرات موفق نشد.",
    uploadError: "آپلود تصویر موفق نشد.",
    requiredTitle: "عنوان الزامی است.",
    deleted: "رکورد با موفقیت حذف شد.",
    imageSaved: "تصویر با موفقیت آپلود و ذخیره شد.",
    upload: "آپلود تصویر",
    uploading: "در حال آپلود...",
    close: "بستن",
    cancel: "انصراف",
    edit: "ویرایش",
    delete: "حذف",
    confirmDelete: "تأیید حذف",
    add: "افزودن",
    noImage: "بدون تصویر",
    s1: "۱. هدر صفحه (Hero)",
    s1d: "نشان، عنوان و زیرعنوان اصلی، تصویر پسزمینه و دکمههای هدر صفحه اصلی.",
    s2: "۲. آمار",
    s2d: "مقادیر و برچسبهای چهار عدد آماری نوار سبز صفحه اصلی.",
    s3: "۳. معرفی شرکت",
    s3d: "عنوان، زیرعنوان، توضیحات و تصویر بخش معرفی شرکت.",
    s4: "۴. خدمات",
    s4d: "عنوان بخش خدمات و فهرست خدمات نمایشدادهشده در صفحه اصلی.",
    s5: "۵. پروژههای منتخب",
    s5d: "عنوان بخش پروژهها، انتخاب پروژههای نمایشدادهشده و مدیریت پروژهها.",
    s6: "۶. شرکا",
    s6d: "عنوان بخش شرکا، افزودن و حذف شرکا و آپلود لوگو.",
    s7: "۷. تصاویر سراسری",
    s7d: "آپلود تصویر هدر، تصویر معرفی، تصاویر پروژهها و لوگوهای شرکا.",
    s8: "۸. بنر دعوت به اقدام (پایان صفحه)",
    s8d: "متن و دکمه بنر پایانی صفحه اصلی.",
    badge: "نشان شرکت (فارسی)",
    badgeEn: "نشان شرکت (انگلیسی)",
    heroTitle: "عنوان اصلی (فارسی)",
    heroTitleEn: "عنوان اصلی (انگلیسی)",
    heroSubtitle: "زیرعنوان اصلی (فارسی)",
    heroSubtitleEn: "زیرعنوان اصلی (انگلیسی)",
    heroImage: "تصویر پسزمینه هدر",
    primaryBtnText: "متن دکمه اول (فارسی)",
    primaryBtnTextEn: "متن دکمه اول (انگلیسی)",
    primaryBtnUrl: "لینک دکمه اول",
    secondaryBtnText: "متن دکمه دوم (فارسی)",
    secondaryBtnTextEn: "متن دکمه دوم (انگلیسی)",
    secondaryBtnUrl: "لینک دکمه دوم",
    statYears: "سال تجربه",
    statProjects: "پروژه تکمیل‌شده",
    statProvinces: "ولایت تحت پوشش",
    statPeople: "نیروی کاری",
    statYearsLabelFa: "برچسب فارسی «سال تجربه»",
    statYearsLabelEn: "برچسب انگلیسی «سال تجربه»",
    statProjectsLabelFa: "برچسب فارسی «پروژه تکمیل‌شده»",
    statProjectsLabelEn: "برچسب انگلیسی «پروژه تکمیل‌شده»",
    statProvincesLabelFa: "برچسب فارسی «ولایت تحت پوشش»",
    statProvincesLabelEn: "برچسب انگلیسی «ولایت تحت پوشش»",
    statPeopleLabelFa: "برچسب فارسی «نیروی کاری»",
    statPeopleLabelEn: "برچسب انگلیسی «نیروی کاری»",
    introEyebrow: "زیرعنوان بخش معرفی (فارسی)",
    introEyebrowEn: "زیرعنوان بخش معرفی (انگلیسی)",
    introTitle: "عنوان بخش معرفی (فارسی)",
    introTitleEn: "عنوان بخش معرفی (انگلیسی)",
    introDesc: "توضیحات معرفی (فارسی)",
    introDescEn: "توضیحات معرفی (انگلیسی)",
    introImage: "تصویر معرفی",
    servicesEyebrow: "زیرعنوان بخش خدمات (فارسی)",
    servicesEyebrowEn: "زیرعنوان بخش خدمات (انگلیسی)",
    servicesTitle: "عنوان بخش خدمات (فارسی)",
    servicesTitleEn: "عنوان بخش خدمات (انگلیسی)",
    servicesDesc: "توضیحات بخش خدمات (فارسی)",
    servicesDescEn: "توضیحات بخش خدمات (انگلیسی)",
    projectsEyebrow: "زیرعنوان بخش پروژهها (فارسی)",
    projectsEyebrowEn: "زیرعنوان بخش پروژهها (انگلیسی)",
    projectsTitle: "عنوان بخش پروژهها (فارسی)",
    projectsTitleEn: "عنوان بخش پروژهها (انگلیسی)",
    projectsDesc: "توضیحات بخش پروژهها (فارسی)",
    projectsDescEn: "توضیحات بخش پروژهها (انگلیسی)",
    partnersEyebrow: "زیرعنوان بخش شرکا (فارسی)",
    partnersEyebrowEn: "زیرعنوان بخش شرکا (انگلیسی)",
    partnersTitle: "عنوان بخش شرکا (فارسی)",
    partnersTitleEn: "عنوان بخش شرکا (انگلیسی)",
    partnersDesc: "توضیحات بخش شرکا (فارسی)",
    partnersDescEn: "توضیحات بخش شرکا (انگلیسی)",
    ctaEyebrow: "زیرعنوان بنر پایانی (فارسی)",
    ctaEyebrowEn: "زیرعنوان بنر پایانی (انگلیسی)",
    ctaTitle: "عنوان بنر پایانی (فارسی)",
    ctaTitleEn: "عنوان بنر پایانی (انگلیسی)",
    ctaDesc: "توضیحات بنر پایانی (فارسی)",
    ctaDescEn: "توضیحات بنر پایانی (انگلیسی)",
    ctaBtnText: "متن دکمه بنر پایانی (فارسی)",
    ctaBtnTextEn: "متن دکمه بنر پایانی (انگلیسی)",
    ctaBtnUrl: "لینک دکمه بنر پایانی",
    servicesList: "فهرست خدمات",
    addService: "افزودن خدمت",
    newService: "خدمت جدید",
    editService: "ویرایش خدمت",
    serviceTitle: "عنوان خدمت",
    serviceDesc: "توضیحات",
    serviceIcon: "آیکون (مثلاً ◆ یا 🔨)",
    serviceImage: "تصویر خدمت",
    serviceCategory: "دستهبندی",
    serviceSort: "ترتیب نمایش",
    noServices: "هنوز خدمتی ثبت نشده است.",
    serviceSaved: "خدمت با موفقیت ذخیره شد.",
    featuredList: "پروژههای نمایشدادهشده در صفحه اصلی",
    featuredHint: "با فعال کردن یک پروژه، در بخش پروژههای منتخب صفحه اصلی نمایش داده میشود.",
    addProject: "افزودن پروژه",
    newProject: "پروژه جدید",
    editProject: "ویرایش پروژه",
    projectTitle: "عنوان پروژه",
    projectSlug: "لینک اختصاصی (خالی = خودکار)",
    projectDesc: "توضیحات",
    projectLocation: "محل",
    projectCategory: "دستهبندی",
    projectStatus: "وضعیت",
    projectProgress: "پیشرفت (%)",
    projectCover: "تصویر شاخص",
    projectImages: "تصاویر پروژه",
    showOnHome: "نمایش در صفحه اصلی",
    noProjects: "هنوز پروژهای ثبت نشده است.",
    projectSaved: "پروژه با موفقیت ذخیره شد.",
    partnersList: "فهرست شرکا",
    addPartner: "افزودن شریک",
    newPartner: "شریک جدید",
    editPartner: "ویرایش شریک",
    partnerName: "نام شریک",
    partnerDesc: "توضیحات",
    partnerWebsite: "وبسایت",
    partnerLogo: "لوگوی شریک",
    partnerCategory: "دستهبندی",
    noPartners: "هنوز شریکی ثبت نشده است.",
    partnerSaved: "شریک با موفقیت ذخیره شد.",
    globalProjects: "تصاویر پروژهها",
    globalPartners: "لوگوهای شرکا",
    yes: "بله",
    no: "خیر",
    published: "منتشر شده",
    language: "زبان",
  },
  en: {
    title: "Home page",
    description: "Manage every section of the website home page. Saved changes apply automatically to the homepage.",
    save: "Save changes",
    saving: "Saving...",
    loading: "Loading home page information...",
    saved: "Changes saved and applied to the home page.",
    loadError: "Could not load home page information.",
    saveError: "Could not save the changes.",
    uploadError: "Could not upload the image.",
    requiredTitle: "Title is required.",
    deleted: "Record deleted successfully.",
    imageSaved: "Image uploaded and saved successfully.",
    upload: "Upload image",
    uploading: "Uploading...",
    close: "Close",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    confirmDelete: "Confirm delete",
    add: "Add",
    noImage: "No image",
    s1: "1. Hero",
    s1d: "Badge, main title and subtitle, background image and hero buttons.",
    s2: "2. Statistics",
    s2d: "Values and labels of the four statistics on the green bar.",
    s3: "3. Company introduction",
    s3d: "Title, subtitle, description and image of the company introduction section.",
    s4: "4. Services",
    s4d: "Services section heading and the service records shown on the home page.",
    s5: "5. Featured projects",
    s5d: "Projects section heading, featured selection and project management.",
    s6: "6. Partners",
    s6d: "Partners section heading, add/delete partners and upload logos.",
    s7: "7. Global images",
    s7d: "Upload hero image, introduction image, project images and partner logos.",
    s8: "8. Call-to-action banner (page end)",
    s8d: "Text and button of the closing banner on the home page.",
    badge: "Company badge (Persian)",
    badgeEn: "Company badge (English)",
    heroTitle: "Main title (Persian)",
    heroTitleEn: "Main title (English)",
    heroSubtitle: "Main subtitle (Persian)",
    heroSubtitleEn: "Main subtitle (English)",
    heroImage: "Hero background image",
    primaryBtnText: "Primary button text (Persian)",
    primaryBtnTextEn: "Primary button text (English)",
    primaryBtnUrl: "Primary button URL",
    secondaryBtnText: "Secondary button text (Persian)",
    secondaryBtnTextEn: "Secondary button text (English)",
    secondaryBtnUrl: "Secondary button URL",
    statYears: "Experience years",
    statProjects: "Completed projects",
    statProvinces: "Provinces covered",
    statPeople: "Workforce count",
    statYearsLabelFa: "Persian label: experience years",
    statYearsLabelEn: "English label: experience years",
    statProjectsLabelFa: "Persian label: completed projects",
    statProjectsLabelEn: "English label: completed projects",
    statProvincesLabelFa: "Persian label: provinces covered",
    statProvincesLabelEn: "English label: provinces covered",
    statPeopleLabelFa: "Persian label: workforce count",
    statPeopleLabelEn: "English label: workforce count",
    introEyebrow: "Introduction subtitle (Persian)",
    introEyebrowEn: "Introduction subtitle (English)",
    introTitle: "Introduction title (Persian)",
    introTitleEn: "Introduction title (English)",
    introDesc: "Introduction description (Persian)",
    introDescEn: "Introduction description (English)",
    introImage: "Introduction image",
    servicesEyebrow: "Services subtitle (Persian)",
    servicesEyebrowEn: "Services subtitle (English)",
    servicesTitle: "Services title (Persian)",
    servicesTitleEn: "Services title (English)",
    servicesDesc: "Services description (Persian)",
    servicesDescEn: "Services description (English)",
    projectsEyebrow: "Projects subtitle (Persian)",
    projectsEyebrowEn: "Projects subtitle (English)",
    projectsTitle: "Projects title (Persian)",
    projectsTitleEn: "Projects title (English)",
    projectsDesc: "Projects description (Persian)",
    projectsDescEn: "Projects description (English)",
    partnersEyebrow: "Partners subtitle (Persian)",
    partnersEyebrowEn: "Partners subtitle (English)",
    partnersTitle: "Partners title (Persian)",
    partnersTitleEn: "Partners title (English)",
    partnersDesc: "Partners description (Persian)",
    partnersDescEn: "Partners description (English)",
    ctaEyebrow: "CTA subtitle (Persian)",
    ctaEyebrowEn: "CTA subtitle (English)",
    ctaTitle: "CTA title (Persian)",
    ctaTitleEn: "CTA title (English)",
    ctaDesc: "CTA description (Persian)",
    ctaDescEn: "CTA description (English)",
    ctaBtnText: "CTA button text (Persian)",
    ctaBtnTextEn: "CTA button text (English)",
    ctaBtnUrl: "CTA button URL",
    servicesList: "Services list",
    addService: "Add service",
    newService: "New service",
    editService: "Edit service",
    serviceTitle: "Service title",
    serviceDesc: "Description",
    serviceIcon: "Icon (e.g. ◆ or 🔨)",
    serviceImage: "Service image",
    serviceCategory: "Category",
    serviceSort: "Sort order",
    noServices: "No services have been added yet.",
    serviceSaved: "Service saved successfully.",
    featuredList: "Projects shown on the home page",
    featuredHint: "Enable a project to show it in the featured projects section of the home page.",
    addProject: "Add project",
    newProject: "New project",
    editProject: "Edit project",
    projectTitle: "Project title",
    projectSlug: "Slug (empty = automatic)",
    projectDesc: "Description",
    projectLocation: "Location",
    projectCategory: "Category",
    projectStatus: "Status",
    projectProgress: "Progress (%)",
    projectCover: "Cover image",
    projectImages: "Project images",
    showOnHome: "Show on home page",
    noProjects: "No projects have been added yet.",
    projectSaved: "Project saved successfully.",
    partnersList: "Partners list",
    addPartner: "Add partner",
    newPartner: "New partner",
    editPartner: "Edit partner",
    partnerName: "Partner name",
    partnerDesc: "Description",
    partnerWebsite: "Website",
    partnerLogo: "Partner logo",
    partnerCategory: "Category",
    noPartners: "No partners have been added yet.",
    partnerSaved: "Partner saved successfully.",
    globalProjects: "Project images",
    globalPartners: "Partner logos",
    yes: "Yes",
    no: "No",
    published: "Published",
    language: "Language",
  },
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal text-slate-800 outline-none transition focus:border-gold"

function TextField({
  label, value, onChange, dir = "ltr", type = "text", textarea = false, rows = 3, placeholder, required = false,
}: {
  label: string; value: string; onChange: (value: string) => void; dir?: "rtl" | "ltr"; type?: string;
  textarea?: boolean; rows?: number; placeholder?: string; required?: boolean
}) {
  return (
    <label className="block text-sm font-bold text-navy">
      {label}{required && <span className="text-red-500"> *</span>}
      {textarea ? (
        <textarea value={value} dir={dir} rows={rows} placeholder={placeholder} onChange={event => onChange(event.target.value)} className={inputClass} />
      ) : (
        <input value={value} dir={dir} type={type} placeholder={placeholder} onChange={event => onChange(event.target.value)} className={inputClass} />
      )}
    </label>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} className="h-4 w-4 accent-[#b8862b]" />
      <span className="text-sm font-bold text-navy">{label}</span>
    </label>
  )
}

function SelectField({ label, value, options, language, onChange }: { label: string; value: string; options: Option[]; language: "fa" | "en"; onChange: (value: string) => void }) {
  return (
    <label className="block text-sm font-bold text-navy">
      {label}
      <select value={value} onChange={event => onChange(event.target.value)} className={inputClass}>
        {options.map(option => (
          <option key={option.value} value={option.value}>{language === "fa" ? option.fa : option.en}</option>
        ))}
      </select>
    </label>
  )
}

function ImageField({
  label, value, onChange, onFile, uploading, uploadLabel, uploadingLabel,
}: {
  label: string; value: string; onChange: (value: string) => void; onFile: (files: FileList | null) => void;
  uploading: boolean; uploadLabel: string; uploadingLabel: string
}) {
  return (
    <div>
      <span className="text-sm font-bold text-navy">{label}</span>
      <input value={value} type="text" dir="ltr" placeholder="/uploads/..." onChange={event => onChange(event.target.value)} className={inputClass} />
      {value && <img src={value} alt={label} className="mt-3 h-28 w-full rounded-xl object-cover" />}
      <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold transition hover:border-gold">
        <UploadCloud size={18} className="text-gold" />
        {uploading ? uploadingLabel : uploadLabel}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={event => {
            const files = event.target.files
            event.target.value = ""
            onFile(files)
          }}
        />
      </label>
    </div>
  )
}

function SectionCard({
  icon, index, title, description, children, onSave, saving, saveLabel, savingLabel,
}: {
  icon: ReactNode; index: number; title: string; description?: string; children: ReactNode;
  onSave?: () => void; saving?: boolean; saveLabel?: string; savingLabel?: string
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="rounded-xl bg-gold/10 p-2 text-gold">{icon}</span>
          <div>
            <span className="text-[11px] font-bold tracking-widest text-gold">{String(index).padStart(2, "0")}</span>
            <h2 className="mt-1 font-display text-xl text-navy">{title}</h2>
            {description && <p className="mt-1 max-w-3xl text-sm text-slate-500">{description}</p>}
          </div>
        </div>
        {onSave && saveLabel && (
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? savingLabel : saveLabel}
          </button>
        )}
      </div>
      {children}
    </section>
  )
}

function ModalShell({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-4" role="dialog" aria-modal="true">
      <div className="mx-auto my-4 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="font-display text-xl text-navy">{title}</h2>
          <button type="button" onClick={onClose} aria-label="close" className="rounded-lg p-2 transition hover:bg-slate-100">
            <X />
          </button>
        </div>
        <div className="grid gap-4 p-6 md:grid-cols-2">{children}</div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">{footer}</div>
      </div>
    </div>
  )
}

function toImages(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string") : []
}

export function HomeModule() {
  const { language } = useLanguage()
  const t = labels[language]
  const dir = language === "fa" ? "rtl" : "ltr"

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [recordSaving, setRecordSaving] = useState(false)
  const [uploadKey, setUploadKey] = useState("")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const [form, setForm] = useState<Record<string, string>>({})
  const [baseValue, setBaseValue] = useState<Record<string, unknown>>({})
  const [featuredIds, setFeaturedIds] = useState<string[]>([])

  const [services, setServices] = useState<ServiceRecord[]>([])
  const [projects, setProjects] = useState<ProjectRecord[]>([])
  const [partners, setPartners] = useState<PartnerRecord[]>([])

  const [serviceEditor, setServiceEditor] = useState<{ id?: string; form: ServiceForm } | null>(null)
  const [projectEditor, setProjectEditor] = useState<{ id?: string; form: ProjectForm } | null>(null)
  const [partnerEditor, setPartnerEditor] = useState<{ id?: string; form: PartnerForm } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

  const reloadRecords = useCallback(async () => {
    const [serviceRows, projectRows, partnerRows] = await Promise.all([
      getModule<ServiceRecord>("services"),
      getModule<ProjectRecord>("projects"),
      getModule<PartnerRecord>("partners"),
    ])
    setServices(serviceRows)
    setProjects(projectRows)
    setPartners(partnerRows)
  }, [])

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [settingsRows] = await Promise.all([getModule<{ key: string; value: Record<string, unknown> }>("settings"), reloadRecords()])
      const record = settingsRows.find(entry => entry.key === HOMEPAGE_SETTINGS_KEY)
      const value = record?.value && typeof record.value === "object" ? record.value : {}
      setBaseValue(value)
      const initial: Record<string, string> = {}
      SETTINGS_KEYS.forEach(key => {
        const entry = value[key]
        initial[key] = entry === undefined || entry === null ? "" : String(entry)
      })
      setForm(initial)
      const ids = value.featured_project_ids
      setFeaturedIds(Array.isArray(ids) ? ids.map(String) : [])
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.loadError)
    } finally {
      setLoading(false)
    }
  }, [reloadRecords, t.loadError])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  function update(key: string, value: string) {
    setForm(previous => ({ ...previous, [key]: value }))
    setSuccess("")
    setError("")
  }

  async function uploadOne(file: File) {
    const result = await uploadFiles([file])
    if (!result.files.length) throw new Error(t.uploadError)
    return result.files[0]
  }

  async function uploadFormImage(key: string, files: FileList | null) {
    const file = files?.[0]
    if (!file) return
    setUploadKey(key)
    setError("")
    try {
      update(key, await uploadOne(file))
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.uploadError)
    } finally {
      setUploadKey("")
    }
  }

  async function persistSettings(nextFeatured?: string[]) {
    setSaving(true)
    setError("")
    setSuccess("")
    try {
      const featured = nextFeatured ?? featuredIds
      const value: Record<string, unknown> = { ...baseValue, ...form, featured_project_ids: featured }
      await saveModule("settings", { key: HOMEPAGE_SETTINGS_KEY, value })
      setBaseValue(value)
      setFeaturedIds(featured)
      window.dispatchEvent(new Event("homepage-settings-updated"))
      setSuccess(t.saved)
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.saveError)
    } finally {
      setSaving(false)
    }
  }

  async function toggleFeatured(id: string) {
    const next = featuredIds.includes(id) ? featuredIds.filter(entry => entry !== id) : [...featuredIds, id]
    await persistSettings(next)
  }

  async function quickUpload(module: "projects" | "partners", id: string, field: "image_url" | "logo_url", files: FileList | null) {
    const file = files?.[0]
    if (!file) return
    setUploadKey(`${module}-${id}`)
    setError("")
    setSuccess("")
    try {
      const url = await uploadOne(file)
      await updateModule(module, id, { [field]: url })
      await reloadRecords()
      setSuccess(t.imageSaved)
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.uploadError)
    } finally {
      setUploadKey("")
    }
  }

  function startCreateService() {
    setServiceEditor({ form: { title: "", description: "", icon: "◆", image_url: "", category: "عمومی", sort_order: "0", is_published: true, language: "fa" } })
    setError("")
    setSuccess("")
  }

  function startEditService(record: ServiceRecord) {
    setServiceEditor({
      id: record.id,
      form: {
        title: record.title || "",
        description: record.description || "",
        icon: record.icon || "",
        image_url: record.image_url || "",
        category: record.category || "عمومی",
        sort_order: String(record.sort_order ?? 0),
        is_published: record.is_published !== false,
        language: record.language === "en" ? "en" : "fa",
      },
    })
    setError("")
    setSuccess("")
  }

  async function persistService() {
    if (!serviceEditor) return
    const editingId = serviceEditor.id
    const value = serviceEditor.form
    if (!value.title.trim()) {
      setError(t.requiredTitle)
      return
    }
    setRecordSaving(true)
    setError("")
    setSuccess("")
    try {
      const payload: Record<string, unknown> = {
        title: value.title.trim(),
        description: value.description,
        icon: value.icon,
        image_url: value.image_url,
        category: value.category,
        sort_order: Number(value.sort_order) || 0,
        is_published: value.is_published,
        language: value.language,
      }
      if (editingId) await updateModule("services", editingId, payload)
      else await saveModule("services", payload)
      setServiceEditor(null)
      await reloadRecords()
      setSuccess(t.serviceSaved)
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.saveError)
    } finally {
      setRecordSaving(false)
    }
  }

  function startCreateProject() {
    setProjectEditor({
      form: {
        title: "", slug: "", description: "", location: "", category: "ساختمان", status: "در حال اجرا",
        progress: "0", image_url: "", images: [], is_published: true, showOnHome: true, language: "fa",
      },
    })
    setError("")
    setSuccess("")
  }

  function startEditProject(record: ProjectRecord) {
    setProjectEditor({
      id: record.id,
      form: {
        title: record.title || "",
        slug: record.slug || "",
        description: record.description || "",
        location: record.location || "",
        category: record.category || "ساختمان",
        status: record.status || "در حال اجرا",
        progress: String(record.progress ?? 0),
        image_url: record.image_url || "",
        images: toImages(record.images),
        is_published: record.is_published !== false,
        showOnHome: featuredIds.includes(record.id),
        language: record.language === "en" ? "en" : "fa",
      },
    })
    setError("")
    setSuccess("")
  }

  async function persistProject() {
    if (!projectEditor) return
    const editingId = projectEditor.id
    const value = projectEditor.form
    if (!value.title.trim()) {
      setError(t.requiredTitle)
      return
    }
    setRecordSaving(true)
    setError("")
    setSuccess("")
    try {
      const payload: Record<string, unknown> = {
        title: value.title.trim(),
        description: value.description,
        location: value.location,
        category: value.category,
        status: value.status,
        progress: Math.max(0, Math.min(100, Number(value.progress) || 0)),
        image_url: value.image_url,
        images: value.images,
        is_published: value.is_published,
        language: value.language,
      }
      if (value.slug.trim()) payload.slug = value.slug.trim()
      let savedId = editingId || ""
      if (editingId) {
        await updateModule("projects", editingId, payload)
      } else {
        const created = await saveModule<{ id?: string }>("projects", payload)
        savedId = String(created?.id || "")
      }
      if (savedId) {
        let nextFeatured = featuredIds
        if (value.showOnHome && !nextFeatured.includes(savedId)) nextFeatured = [...nextFeatured, savedId]
        if (!value.showOnHome) nextFeatured = nextFeatured.filter(entry => entry !== savedId)
        const changed = nextFeatured.length !== featuredIds.length || nextFeatured.some((entry, index) => entry !== featuredIds[index])
        if (changed) await persistSettings(nextFeatured)
      }
      setProjectEditor(null)
      await reloadRecords()
      setSuccess(t.projectSaved)
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.saveError)
    } finally {
      setRecordSaving(false)
    }
  }

  function startCreatePartner() {
    setPartnerEditor({ form: { name: "", description: "", website: "", logo_url: "", category: "عمومی", is_published: true, language: "fa" } })
    setError("")
    setSuccess("")
  }

  function startEditPartner(record: PartnerRecord) {
    setPartnerEditor({
      id: record.id,
      form: {
        name: record.name || "",
        description: record.description || "",
        website: record.website || "",
        logo_url: record.logo_url || "",
        category: record.category || "عمومی",
        is_published: record.is_published !== false,
        language: record.language === "en" ? "en" : "fa",
      },
    })
    setError("")
    setSuccess("")
  }

  async function persistPartner() {
    if (!partnerEditor) return
    const editingId = partnerEditor.id
    const value = partnerEditor.form
    if (!value.name.trim()) {
      setError(t.requiredTitle)
      return
    }
    setRecordSaving(true)
    setError("")
    setSuccess("")
    try {
      const payload: Record<string, unknown> = {
        name: value.name.trim(),
        description: value.description,
        website: value.website,
        logo_url: value.logo_url,
        category: value.category,
        is_published: value.is_published,
        language: value.language,
      }
      if (editingId) await updateModule("partners", editingId, payload)
      else await saveModule("partners", payload)
      setPartnerEditor(null)
      await reloadRecords()
      setSuccess(t.partnerSaved)
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.saveError)
    } finally {
      setRecordSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    const target = deleteTarget
    setRecordSaving(true)
    setError("")
    setSuccess("")
    try {
      await removeModule(target.module, target.id)
      setDeleteTarget(null)
      if (target.module === "projects") {
        const next = featuredIds.filter(entry => entry !== target.id)
        if (next.length !== featuredIds.length) await persistSettings(next)
      }
      await reloadRecords()
      setSuccess(t.deleted)
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : t.saveError)
    } finally {
      setRecordSaving(false)
    }
  }

  const saveButton = (
    <button
      type="button"
      onClick={() => void persistSettings()}
      disabled={saving || loading}
      className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
    >
      <Save size={18} />
      {saving ? t.saving : t.save}
    </button>
  )

  const modalButtons = (
    <>
      <button
        type="button"
        onClick={() => { setServiceEditor(null); setProjectEditor(null); setPartnerEditor(null) }}
        className="rounded-xl border border-slate-200 px-5 py-2 text-sm font-bold transition hover:bg-slate-50"
      >
        {t.cancel}
      </button>
      <button
        type="button"
        disabled={recordSaving}
        onClick={() => {
          if (serviceEditor) void persistService()
          else if (projectEditor) void persistProject()
          else if (partnerEditor) void persistPartner()
        }}
        className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
      >
        <Save size={17} />
        {recordSaving ? t.saving : t.save}
      </button>
    </>
  )

  const grid = "grid gap-4 md:grid-cols-2"

  return (
    <div className="min-h-screen space-y-6 bg-slate-100 p-4 text-slate-800 md:p-8" dir={dir}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-gold">KHORASANI CMS</span>
          <h1 className="mt-2 flex items-center gap-2 font-display text-3xl text-navy">
            <HomeIcon className="h-7 w-7 text-gold" />
            {t.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">{t.description}</p>
        </div>
        {saveButton}
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label={t.close}>
            <X size={18} />
          </button>
        </div>
      )}
      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700" role="status">
          <span className="flex items-center gap-2">
            <Check size={18} />
            {success}
          </span>
          <button type="button" onClick={() => setSuccess("")} aria-label={t.close}>
            <X size={18} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">{t.loading}</div>
      ) : (
        <>
          <SectionCard
            icon={<FileText size={20} />} index={1} title={t.s1} description={t.s1d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <TextField label={t.badge} value={form.hero_eyebrow_fa || ""} dir="rtl" onChange={value => update("hero_eyebrow_fa", value)} />
              <TextField label={t.badgeEn} value={form.hero_eyebrow_en || ""} onChange={value => update("hero_eyebrow_en", value)} />
              <TextField label={t.heroTitle} value={form.hero_title_fa || ""} dir="rtl" textarea onChange={value => update("hero_title_fa", value)} />
              <TextField label={t.heroTitleEn} value={form.hero_title_en || ""} textarea onChange={value => update("hero_title_en", value)} />
              <TextField label={t.heroSubtitle} value={form.hero_description_fa || ""} dir="rtl" textarea onChange={value => update("hero_description_fa", value)} />
              <TextField label={t.heroSubtitleEn} value={form.hero_description_en || ""} textarea onChange={value => update("hero_description_en", value)} />
              <TextField label={t.primaryBtnText} value={form.hero_primary_btn_text_fa || ""} dir="rtl" onChange={value => update("hero_primary_btn_text_fa", value)} />
              <TextField label={t.primaryBtnTextEn} value={form.hero_primary_btn_text_en || ""} onChange={value => update("hero_primary_btn_text_en", value)} />
              <TextField label={t.primaryBtnUrl} value={form.hero_primary_btn_url || ""} placeholder="/projects" onChange={value => update("hero_primary_btn_url", value)} />
              <TextField label={t.secondaryBtnUrl} value={form.hero_secondary_btn_url || ""} placeholder="/contact" onChange={value => update("hero_secondary_btn_url", value)} />
              <TextField label={t.secondaryBtnText} value={form.hero_secondary_btn_text_fa || ""} dir="rtl" onChange={value => update("hero_secondary_btn_text_fa", value)} />
              <TextField label={t.secondaryBtnTextEn} value={form.hero_secondary_btn_text_en || ""} onChange={value => update("hero_secondary_btn_text_en", value)} />
              <div className="md:col-span-2">
                <ImageField
                  label={t.heroImage}
                  value={form.hero_image_url || ""}
                  onChange={value => update("hero_image_url", value)}
                  onFile={files => void uploadFormImage("hero_image_url", files)}
                  uploading={uploadKey === "hero_image_url"}
                  uploadLabel={t.upload}
                  uploadingLabel={t.uploading}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={<BarChart3 size={20} />} index={2} title={t.s2} description={t.s2d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <TextField label={t.statYears} value={form.stats_years || ""} dir="rtl" onChange={value => update("stats_years", value)} />
              <TextField label={t.statYearsLabelFa} value={form.stats_years_label_fa || ""} dir="rtl" onChange={value => update("stats_years_label_fa", value)} />
              <TextField label={t.statProjects} value={form.stats_projects || ""} dir="rtl" onChange={value => update("stats_projects", value)} />
              <TextField label={t.statProjectsLabelFa} value={form.stats_projects_label_fa || ""} dir="rtl" onChange={value => update("stats_projects_label_fa", value)} />
              <TextField label={t.statProvinces} value={form.stats_provinces || ""} dir="rtl" onChange={value => update("stats_provinces", value)} />
              <TextField label={t.statProvincesLabelFa} value={form.stats_provinces_label_fa || ""} dir="rtl" onChange={value => update("stats_provinces_label_fa", value)} />
              <TextField label={t.statPeople} value={form.stats_people || ""} dir="rtl" onChange={value => update("stats_people", value)} />
              <TextField label={t.statPeopleLabelFa} value={form.stats_people_label_fa || ""} dir="rtl" onChange={value => update("stats_people_label_fa", value)} />
              <TextField label={t.statYearsLabelEn} value={form.stats_years_label_en || ""} onChange={value => update("stats_years_label_en", value)} />
              <TextField label={t.statProjectsLabelEn} value={form.stats_projects_label_en || ""} onChange={value => update("stats_projects_label_en", value)} />
              <TextField label={t.statProvincesLabelEn} value={form.stats_provinces_label_en || ""} onChange={value => update("stats_provinces_label_en", value)} />
              <TextField label={t.statPeopleLabelEn} value={form.stats_people_label_en || ""} onChange={value => update("stats_people_label_en", value)} />
            </div>
          </SectionCard>

          <SectionCard
            icon={<ImageIcon size={20} />} index={3} title={t.s3} description={t.s3d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <TextField label={t.introEyebrow} value={form.about_eyebrow_fa || ""} dir="rtl" onChange={value => update("about_eyebrow_fa", value)} />
              <TextField label={t.introEyebrowEn} value={form.about_eyebrow_en || ""} onChange={value => update("about_eyebrow_en", value)} />
              <TextField label={t.introTitle} value={form.about_title_fa || ""} dir="rtl" onChange={value => update("about_title_fa", value)} />
              <TextField label={t.introTitleEn} value={form.about_title_en || ""} onChange={value => update("about_title_en", value)} />
              <TextField label={t.introDesc} value={form.about_description_fa || ""} dir="rtl" textarea onChange={value => update("about_description_fa", value)} />
              <TextField label={t.introDescEn} value={form.about_description_en || ""} textarea onChange={value => update("about_description_en", value)} />
              <div className="md:col-span-2">
                <ImageField
                  label={t.introImage}
                  value={form.about_image_url || ""}
                  onChange={value => update("about_image_url", value)}
                  onFile={files => void uploadFormImage("about_image_url", files)}
                  uploading={uploadKey === "about_image_url"}
                  uploadLabel={t.upload}
                  uploadingLabel={t.uploading}
                />
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={<Layers size={20} />} index={4} title={t.s4} description={t.s4d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <TextField label={t.servicesEyebrow} value={form.services_eyebrow_fa || ""} dir="rtl" onChange={value => update("services_eyebrow_fa", value)} />
              <TextField label={t.servicesEyebrowEn} value={form.services_eyebrow_en || ""} onChange={value => update("services_eyebrow_en", value)} />
              <TextField label={t.servicesTitle} value={form.services_title_fa || ""} dir="rtl" onChange={value => update("services_title_fa", value)} />
              <TextField label={t.servicesTitleEn} value={form.services_title_en || ""} onChange={value => update("services_title_en", value)} />
              <TextField label={t.servicesDesc} value={form.services_description_fa || ""} dir="rtl" textarea onChange={value => update("services_description_fa", value)} />
              <TextField label={t.servicesDescEn} value={form.services_description_en || ""} textarea onChange={value => update("services_description_en", value)} />
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg text-navy">{t.servicesList}</h3>
                <button
                  type="button"
                  onClick={startCreateService}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0c2f52]"
                >
                  <Plus size={17} />
                  {t.addService}
                </button>
              </div>
              <div className="space-y-2">
                {services.length === 0 && <p className="text-sm text-slate-500">{t.noServices}</p>}
                {services.map(service => (
                  <div key={service.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                    {service.image_url ? (
                      <img src={service.image_url} alt="" className="h-12 w-14 rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-12 w-14 place-items-center rounded-lg bg-slate-100 text-slate-400">
                        <ImageIcon size={18} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-navy">{service.title}</p>
                      <p className="truncate text-xs text-slate-400">{service.category} · {service.sort_order ?? 0}</p>
                    </div>
                    <button
                      type="button"
                      title={t.edit}
                      aria-label={t.edit}
                      onClick={() => startEditService(service)}
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      title={t.delete}
                      aria-label={t.delete}
                      onClick={() => { setDeleteTarget({ module: "services", id: service.id, label: service.title || "" }); setSuccess(""); setError("") }}
                      className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={<FolderKanban size={20} />} index={5} title={t.s5} description={t.s5d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <TextField label={t.projectsEyebrow} value={form.projects_eyebrow_fa || ""} dir="rtl" onChange={value => update("projects_eyebrow_fa", value)} />
              <TextField label={t.projectsEyebrowEn} value={form.projects_eyebrow_en || ""} onChange={value => update("projects_eyebrow_en", value)} />
              <TextField label={t.projectsTitle} value={form.projects_title_fa || ""} dir="rtl" onChange={value => update("projects_title_fa", value)} />
              <TextField label={t.projectsTitleEn} value={form.projects_title_en || ""} onChange={value => update("projects_title_en", value)} />
              <TextField label={t.projectsDesc} value={form.projects_description_fa || ""} dir="rtl" textarea onChange={value => update("projects_description_fa", value)} />
              <TextField label={t.projectsDescEn} value={form.projects_description_en || ""} textarea onChange={value => update("projects_description_en", value)} />
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg text-navy">{t.featuredList}</h3>
                  <p className="mt-1 text-xs text-slate-500">{t.featuredHint}</p>
                </div>
                <button
                  type="button"
                  onClick={startCreateProject}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0c2f52]"
                >
                  <Plus size={17} />
                  {t.addProject}
                </button>
              </div>
              <div className="space-y-2">
                {projects.length === 0 && <p className="text-sm text-slate-500">{t.noProjects}</p>}
                {projects.map(project => (
                  <div key={project.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                    <input
                      type="checkbox"
                      checked={featuredIds.includes(project.id)}
                      disabled={saving}
                      aria-label={t.showOnHome}
                      onChange={() => void toggleFeatured(project.id)}
                      className="h-4 w-4 accent-[#b8862b]"
                    />
                    {project.image_url ? (
                      <img src={project.image_url} alt="" className="h-12 w-14 rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-12 w-14 place-items-center rounded-lg bg-slate-100 text-slate-400">
                        <ImageIcon size={18} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-navy">{project.title}</p>
                      <p className="truncate text-xs text-slate-400">{project.location} · {project.progress ?? 0}%</p>
                    </div>
                    <button
                      type="button"
                      title={t.edit}
                      aria-label={t.edit}
                      onClick={() => startEditProject(project)}
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      title={t.delete}
                      aria-label={t.delete}
                      onClick={() => { setDeleteTarget({ module: "projects", id: project.id, label: project.title || "" }); setSuccess(""); setError("") }}
                      className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={<Handshake size={20} />} index={6} title={t.s6} description={t.s6d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <TextField label={t.partnersEyebrow} value={form.partners_eyebrow_fa || ""} dir="rtl" onChange={value => update("partners_eyebrow_fa", value)} />
              <TextField label={t.partnersEyebrowEn} value={form.partners_eyebrow_en || ""} onChange={value => update("partners_eyebrow_en", value)} />
              <TextField label={t.partnersTitle} value={form.partners_title_fa || ""} dir="rtl" onChange={value => update("partners_title_fa", value)} />
              <TextField label={t.partnersTitleEn} value={form.partners_title_en || ""} onChange={value => update("partners_title_en", value)} />
              <TextField label={t.partnersDesc} value={form.partners_description_fa || ""} dir="rtl" textarea onChange={value => update("partners_description_fa", value)} />
              <TextField label={t.partnersDescEn} value={form.partners_description_en || ""} textarea onChange={value => update("partners_description_en", value)} />
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg text-navy">{t.partnersList}</h3>
                <button
                  type="button"
                  onClick={startCreatePartner}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white transition hover:bg-[#0c2f52]"
                >
                  <Plus size={17} />
                  {t.addPartner}
                </button>
              </div>
              <div className="space-y-2">
                {partners.length === 0 && <p className="text-sm text-slate-500">{t.noPartners}</p>}
                {partners.map(partner => (
                  <div key={partner.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                    {partner.logo_url ? (
                      <img src={partner.logo_url} alt="" className="h-12 w-14 rounded-lg object-contain" />
                    ) : (
                      <div className="grid h-12 w-14 place-items-center rounded-lg bg-slate-100 text-slate-400">
                        <ImageIcon size={18} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-navy">{partner.name}</p>
                      <p className="truncate text-xs text-slate-400">{partner.category}</p>
                    </div>
                    <button
                      type="button"
                      title={t.edit}
                      aria-label={t.edit}
                      onClick={() => startEditPartner(partner)}
                      className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      type="button"
                      title={t.delete}
                      aria-label={t.delete}
                      onClick={() => { setDeleteTarget({ module: "partners", id: partner.id, label: partner.name || "" }); setSuccess(""); setError("") }}
                      className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={<ImageIcon size={20} />} index={7} title={t.s7} description={t.s7d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <ImageField
                label={t.heroImage}
                value={form.hero_image_url || ""}
                onChange={value => update("hero_image_url", value)}
                onFile={files => void uploadFormImage("hero_image_url", files)}
                uploading={uploadKey === "hero_image_url"}
                uploadLabel={t.upload}
                uploadingLabel={t.uploading}
              />
              <ImageField
                label={t.introImage}
                value={form.about_image_url || ""}
                onChange={value => update("about_image_url", value)}
                onFile={files => void uploadFormImage("about_image_url", files)}
                uploading={uploadKey === "about_image_url"}
                uploadLabel={t.upload}
                uploadingLabel={t.uploading}
              />
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="mb-4 font-display text-lg text-navy">{t.globalProjects}</h3>
              <div className="grid gap-4 md:grid-cols-3">
                {projects.length === 0 && <p className="text-sm text-slate-500">{t.noProjects}</p>}
                {projects.map(project => (
                  <div key={project.id} className="rounded-xl border border-slate-200 p-3">
                    {project.image_url ? (
                      <img src={project.image_url} alt="" className="h-32 w-full rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-32 w-full place-items-center rounded-lg bg-slate-100 text-xs text-slate-400">{t.noImage}</div>
                    )}
                    <p className="mt-2 truncate text-sm font-bold text-navy">{project.title}</p>
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold transition hover:border-gold">
                      <UploadCloud size={15} className="text-gold" />
                      {uploadKey === `projects-${project.id}` ? t.uploading : t.upload}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={event => {
                          const files = event.target.files
                          event.target.value = ""
                          void quickUpload("projects", project.id, "image_url", files)
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="mb-4 font-display text-lg text-navy">{t.globalPartners}</h3>
              <div className="grid gap-4 md:grid-cols-3">
                {partners.length === 0 && <p className="text-sm text-slate-500">{t.noPartners}</p>}
                {partners.map(partner => (
                  <div key={partner.id} className="rounded-xl border border-slate-200 p-3">
                    {partner.logo_url ? (
                      <img src={partner.logo_url} alt="" className="h-32 w-full rounded-lg object-contain" />
                    ) : (
                      <div className="grid h-32 w-full place-items-center rounded-lg bg-slate-100 text-xs text-slate-400">{t.noImage}</div>
                    )}
                    <p className="mt-2 truncate text-sm font-bold text-navy">{partner.name}</p>
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold transition hover:border-gold">
                      <UploadCloud size={15} className="text-gold" />
                      {uploadKey === `partners-${partner.id}` ? t.uploading : t.upload}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={event => {
                          const files = event.target.files
                          event.target.value = ""
                          void quickUpload("partners", partner.id, "logo_url", files)
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>

          <SectionCard
            icon={<Briefcase size={20} />} index={8} title={t.s8} description={t.s8d}
            onSave={() => void persistSettings()} saving={saving} saveLabel={t.save} savingLabel={t.saving}
          >
            <div className={grid}>
              <TextField label={t.ctaEyebrow} value={form.cta_eyebrow_fa || ""} dir="rtl" onChange={value => update("cta_eyebrow_fa", value)} />
              <TextField label={t.ctaEyebrowEn} value={form.cta_eyebrow_en || ""} onChange={value => update("cta_eyebrow_en", value)} />
              <TextField label={t.ctaTitle} value={form.cta_title_fa || ""} dir="rtl" onChange={value => update("cta_title_fa", value)} />
              <TextField label={t.ctaTitleEn} value={form.cta_title_en || ""} onChange={value => update("cta_title_en", value)} />
              <TextField label={t.ctaDesc} value={form.cta_description_fa || ""} dir="rtl" textarea onChange={value => update("cta_description_fa", value)} />
              <TextField label={t.ctaDescEn} value={form.cta_description_en || ""} textarea onChange={value => update("cta_description_en", value)} />
              <TextField label={t.ctaBtnText} value={form.cta_btn_text_fa || ""} dir="rtl" onChange={value => update("cta_btn_text_fa", value)} />
              <TextField label={t.ctaBtnTextEn} value={form.cta_btn_text_en || ""} onChange={value => update("cta_btn_text_en", value)} />
              <TextField label={t.ctaBtnUrl} value={form.cta_btn_url || ""} placeholder="/contact" onChange={value => update("cta_btn_url", value)} />
            </div>
          </SectionCard>

          <div className="flex justify-end">{saveButton}</div>
        </>
      )}

      {serviceEditor && (
        <ModalShell
          title={serviceEditor.id ? t.editService : t.newService}
          onClose={() => setServiceEditor(null)}
          footer={modalButtons}
        >
          <TextField
            label={t.serviceTitle}
            required
            dir="rtl"
            value={serviceEditor.form.title}
            onChange={value => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, title: value } })}
          />
          <SelectField
            label={t.serviceCategory}
            value={serviceEditor.form.category}
            options={serviceCategoryOptions}
            language={language}
            onChange={value => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, category: value } })}
          />
          <TextField
            label={t.serviceDesc}
            dir="rtl"
            textarea
            value={serviceEditor.form.description}
            onChange={value => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, description: value } })}
          />
          <TextField
            label={t.serviceIcon}
            value={serviceEditor.form.icon}
            onChange={value => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, icon: value } })}
          />
          <TextField
            label={t.serviceSort}
            type="number"
            value={serviceEditor.form.sort_order}
            onChange={value => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, sort_order: value } })}
          />
          <SelectField
            label={t.language}
            value={serviceEditor.form.language}
            options={languageOptions}
            language={language}
            onChange={value => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, language: value } })}
          />
          <div className="md:col-span-2">
            <ImageField
              label={t.serviceImage}
              value={serviceEditor.form.image_url}
              onChange={value => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, image_url: value } })}
              onFile={files => {
                const file = files?.[0]
                if (!file) return
                setUploadKey("service.image_url")
                void uploadOne(file)
                  .then(url => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, image_url: url } }))
                  .catch(caught => setError(caught instanceof Error && caught.message ? caught.message : t.uploadError))
                  .finally(() => setUploadKey(""))
              }}
              uploading={uploadKey === "service.image_url"}
              uploadLabel={t.upload}
              uploadingLabel={t.uploading}
            />
          </div>
          <div className="md:col-span-2">
            <Toggle
              label={`${t.published} (${serviceEditor.form.is_published ? t.yes : t.no})`}
              checked={serviceEditor.form.is_published}
              onChange={checked => setServiceEditor(previous => previous && { ...previous, form: { ...previous.form, is_published: checked } })}
            />
          </div>
          {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 md:col-span-2">{error}</div>}
        </ModalShell>
      )}

      {projectEditor && (
        <ModalShell
          title={projectEditor.id ? t.editProject : t.newProject}
          onClose={() => setProjectEditor(null)}
          footer={modalButtons}
        >
          <TextField
            label={t.projectTitle}
            required
            dir="rtl"
            value={projectEditor.form.title}
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, title: value } })}
          />
          <TextField
            label={t.projectSlug}
            value={projectEditor.form.slug}
            placeholder="project-slug"
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, slug: value } })}
          />
          <TextField
            label={t.projectDesc}
            dir="rtl"
            textarea
            value={projectEditor.form.description}
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, description: value } })}
          />
          <TextField
            label={t.projectLocation}
            dir="rtl"
            value={projectEditor.form.location}
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, location: value } })}
          />
          <SelectField
            label={t.projectCategory}
            value={projectEditor.form.category}
            options={projectCategoryOptions}
            language={language}
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, category: value } })}
          />
          <SelectField
            label={t.projectStatus}
            value={projectEditor.form.status}
            options={statusOptions}
            language={language}
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, status: value } })}
          />
          <TextField
            label={t.projectProgress}
            type="number"
            value={projectEditor.form.progress}
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, progress: value } })}
          />
          <SelectField
            label={t.language}
            value={projectEditor.form.language}
            options={languageOptions}
            language={language}
            onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, language: value } })}
          />
          <div className="md:col-span-2">
            <ImageField
              label={t.projectCover}
              value={projectEditor.form.image_url}
              onChange={value => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, image_url: value } })}
              onFile={files => {
                const file = files?.[0]
                if (!file) return
                setUploadKey("project.image_url")
                void uploadOne(file)
                  .then(url => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, image_url: url } }))
                  .catch(caught => setError(caught instanceof Error && caught.message ? caught.message : t.uploadError))
                  .finally(() => setUploadKey(""))
              }}
              uploading={uploadKey === "project.image_url"}
              uploadLabel={t.upload}
              uploadingLabel={t.uploading}
            />
          </div>
          <div className="md:col-span-2">
            <span className="text-sm font-bold text-navy">{t.projectImages}</span>
            <div className="mt-2 flex flex-wrap gap-3">
              {projectEditor.form.images.map((source, index) => (
                <div key={`${source}-${index}`} className="relative">
                  <img src={source} alt="" className="h-20 w-24 rounded-lg object-cover" />
                  <button
                    type="button"
                    aria-label={t.delete}
                    onClick={() => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, images: previous.form.images.filter((_, position) => position !== index) } })}
                    className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
              <label className="inline-flex h-20 w-24 cursor-pointer items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 text-xs font-bold text-slate-500 transition hover:border-gold">
                {uploadKey === "project.images" ? t.uploading : t.upload}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={event => {
                    const files = Array.from(event.target.files ?? [])
                    event.target.value = ""
                    if (!files.length) return
                    setUploadKey("project.images")
                    void uploadFiles(files)
                      .then(result => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, images: [...previous.form.images, ...result.files] } }))
                      .catch(caught => setError(caught instanceof Error && caught.message ? caught.message : t.uploadError))
                      .finally(() => setUploadKey(""))
                  }}
                />
              </label>
            </div>
          </div>
          <div className="md:col-span-2 grid gap-3 sm:grid-cols-2">
            <Toggle
              label={`${t.published} (${projectEditor.form.is_published ? t.yes : t.no})`}
              checked={projectEditor.form.is_published}
              onChange={checked => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, is_published: checked } })}
            />
            <Toggle
              label={`${t.showOnHome} (${projectEditor.form.showOnHome ? t.yes : t.no})`}
              checked={projectEditor.form.showOnHome}
              onChange={checked => setProjectEditor(previous => previous && { ...previous, form: { ...previous.form, showOnHome: checked } })}
            />
          </div>
          {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 md:col-span-2">{error}</div>}
        </ModalShell>
      )}

      {partnerEditor && (
        <ModalShell
          title={partnerEditor.id ? t.editPartner : t.newPartner}
          onClose={() => setPartnerEditor(null)}
          footer={modalButtons}
        >
          <TextField
            label={t.partnerName}
            required
            dir="rtl"
            value={partnerEditor.form.name}
            onChange={value => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, name: value } })}
          />
          <SelectField
            label={t.partnerCategory}
            value={partnerEditor.form.category}
            options={partnerCategoryOptions}
            language={language}
            onChange={value => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, category: value } })}
          />
          <TextField
            label={t.partnerDesc}
            dir="rtl"
            textarea
            value={partnerEditor.form.description}
            onChange={value => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, description: value } })}
          />
          <TextField
            label={t.partnerWebsite}
            placeholder="https://..."
            value={partnerEditor.form.website}
            onChange={value => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, website: value } })}
          />
          <SelectField
            label={t.language}
            value={partnerEditor.form.language}
            options={languageOptions}
            language={language}
            onChange={value => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, language: value } })}
          />
          <div className="md:col-span-2">
            <ImageField
              label={t.partnerLogo}
              value={partnerEditor.form.logo_url}
              onChange={value => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, logo_url: value } })}
              onFile={files => {
                const file = files?.[0]
                if (!file) return
                setUploadKey("partner.logo_url")
                void uploadOne(file)
                  .then(url => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, logo_url: url } }))
                  .catch(caught => setError(caught instanceof Error && caught.message ? caught.message : t.uploadError))
                  .finally(() => setUploadKey(""))
              }}
              uploading={uploadKey === "partner.logo_url"}
              uploadLabel={t.upload}
              uploadingLabel={t.uploading}
            />
          </div>
          <div className="md:col-span-2">
            <Toggle
              label={`${t.published} (${partnerEditor.form.is_published ? t.yes : t.no})`}
              checked={partnerEditor.form.is_published}
              onChange={checked => setPartnerEditor(previous => previous && { ...previous, form: { ...previous.form, is_published: checked } })}
            />
          </div>
          {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 md:col-span-2">{error}</div>}
        </ModalShell>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/70 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="font-display text-xl text-navy">{t.confirmDelete}</h2>
            <p className="mt-3 text-sm text-slate-600">{deleteTarget.label}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-5 py-2 text-sm font-bold transition hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={recordSaving}
                onClick={() => void confirmDelete()}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 size={17} />
                {recordSaving ? t.saving : t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HomeModule
