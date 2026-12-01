import { LANGUAGES, LANGUAGE_ENGLISH_NAMES, LANGUAGE_LABELS } from "../../utils/language"
import type { Language } from "../../hooks/useLanguage"

export type LocalizedText = Record<Language, string>

export interface SelectOption {
  value: string
  label: LocalizedText
}

export interface OptionsModule {
  module: string
  value: string
  label: string
}

export interface ModuleField {
  name: string
  type: "text" | "textarea" | "number" | "date" | "datetime-local" | "select" | "checkbox" | "url" | "image" | "file" | "json"
  label: LocalizedText
  placeholder?: LocalizedText
  options?: SelectOption[]
  optionsModule?: OptionsModule
  required?: boolean
  nullable?: boolean
  language?: boolean
  multiple?: boolean
  accept?: string
  step?: string
  min?: number
  max?: number
  defaultValue?: unknown
}

export interface BooleanFilter {
  name: string
  label: LocalizedText
  activeLabel: LocalizedText
  inactiveLabel: LocalizedText
}

export interface ModuleConfig {
  name: string
  title: LocalizedText
  description: LocalizedText
  fields: ModuleField[]
  searchable: string[]
  filters?: BooleanFilter[]
  primaryField: string
  secondaryField?: string
  imageField?: string
  columns?: string[]
  deletable?: boolean
}

const languageOptions: SelectOption[] = LANGUAGES.map(code => ({
  value: code,
  label: { fa: LANGUAGE_LABELS[code], en: LANGUAGE_ENGLISH_NAMES[code] },
}))

const publishedFilter: BooleanFilter = {
  name: "is_published",
  label: { fa: "وضعیت نشر", en: "Publication" },
  activeLabel: { fa: "منتشر شده", en: "Published" },
  inactiveLabel: { fa: "پیشنویس", en: "Draft" },
}

const featuredFilter: BooleanFilter = {
  name: "is_featured",
  label: { fa: "ویژه", en: "Featured" },
  activeLabel: { fa: "ویژه", en: "Featured" },
  inactiveLabel: { fa: "عادی", en: "Standard" },
}

const activeFilter: BooleanFilter = {
  name: "is_active",
  label: { fa: "وضعیت", en: "Status" },
  activeLabel: { fa: "فعال", en: "Active" },
  inactiveLabel: { fa: "غیرفعال", en: "Inactive" },
}

const readFilter: BooleanFilter = {
  name: "is_read",
  label: { fa: "وضعیت خواندن", en: "Read status" },
  activeLabel: { fa: "خوانده شده", en: "Read" },
  inactiveLabel: { fa: "خوانده نشده", en: "Unread" },
}

const archivedFilter: BooleanFilter = {
  name: "is_archived",
  label: { fa: "آرشیو", en: "Archive" },
  activeLabel: { fa: "آرشیو شده", en: "Archived" },
  inactiveLabel: { fa: "فعال", en: "Active" },
}

const spamFilter: BooleanFilter = {
  name: "is_spam",
  label: { fa: "هرزنامه", en: "Spam" },
  activeLabel: { fa: "هرزنامه", en: "Spam" },
  inactiveLabel: { fa: "عادی", en: "Normal" },
}

const languageField: ModuleField = {
  name: "language",
  type: "select",
  label: { fa: "زبان", en: "Language" },
  options: languageOptions,
  language: true,
  defaultValue: "fa",
}

const generalCategory = { value: "عمومی", label: { fa: "عمومی", en: "General" } }

export const projectsConfig: ModuleConfig = {
  name: "projects",
  title: { fa: "پروژهها", en: "Projects" },
  description: {
    fa: "ایجاد، ویرایش، انتشار و مدیریت پروژهها به زبان فارسی و انگلیسی",
    en: "Create, edit, publish and manage projects in Persian and English",
  },
  primaryField: "title",
  secondaryField: "location",
  imageField: "image_url",
  columns: ["category", "status", "progress"],
  fields: [
    { name: "title", type: "text", label: { fa: "عنوان پروژه", en: "Project title" }, required: true },
    { name: "slug", type: "text", label: { fa: "لینک اختصاصی", en: "Slug" }, placeholder: { fa: "project-slug", en: "project-slug" } },
    { name: "description", type: "textarea", label: { fa: "توضیحات", en: "Description" } },
    { name: "location", type: "text", label: { fa: "محل", en: "Location" } },
    {
      name: "category",
      type: "select",
      label: { fa: "دستهبندی", en: "Category" },
      defaultValue: "ساختمان",
      options: [
        { value: "ساختمان", label: { fa: "ساختمان", en: "Construction" } },
        { value: "زیرساخت", label: { fa: "زیرساخت", en: "Infrastructure" } },
        { value: "جادهسازی", label: { fa: "جادهسازی", en: "Road construction" } },
        { value: "معادن", label: { fa: "معادن", en: "Mining" } },
        generalCategory,
      ],
    },
    {
      name: "status",
      type: "select",
      label: { fa: "وضعیت پروژه", en: "Project status" },
      defaultValue: "در حال اجرا",
      options: [
        { value: "در حال اجرا", label: { fa: "در حال اجرا", en: "In progress" } },
        { value: "تکمیل شده", label: { fa: "تکمیل شده", en: "Completed" } },
        { value: "برنامه ریزی", label: { fa: "برنامه ریزی", en: "Planned" } },
      ],
    },
    { name: "progress", type: "number", label: { fa: "پیشرفت", en: "Progress" }, min: 0, max: 100, defaultValue: 0 },
    { name: "budget", type: "number", label: { fa: "بودجه", en: "Budget" }, step: "0.01", defaultValue: 0 },
    { name: "start_date", type: "date", label: { fa: "تاریخ شروع", en: "Start date" }, nullable: true },
    { name: "completion_date", type: "date", label: { fa: "تاریخ تکمیل", en: "Completion date" }, nullable: true },
    { name: "image_url", type: "image", label: { fa: "تصویر شاخص", en: "Cover image" }, accept: "image/*" },
    { name: "images", type: "json", label: { fa: "تصاویر", en: "Images" }, accept: "image/*", multiple: true, defaultValue: [] },
    { name: "is_published", type: "checkbox", label: { fa: "منتشر شده", en: "Published" }, defaultValue: true },
    { name: "is_featured", type: "checkbox", label: { fa: "ویژه", en: "Featured" }, defaultValue: false },
    { name: "sort_order", type: "number", label: { fa: "ترتیب نمایش", en: "Sort order" }, defaultValue: 0 },
    languageField,
  ],
  searchable: ["title", "slug", "description", "location", "category", "status"],
  filters: [publishedFilter, featuredFilter],
}

export const servicesConfig: ModuleConfig = {
  name: "services",
  title: { fa: "خدمات", en: "Services" },
  description: {
    fa: "مدیریت خدمات و محتوای فارسی و انگلیسی سایت",
    en: "Manage the website services and bilingual content",
  },
  primaryField: "title",
  secondaryField: "description",
  imageField: "image_url",
  columns: ["category", "sort_order"],
  fields: [
    { name: "title", type: "text", label: { fa: "عنوان خدمت", en: "Service title" }, required: true },
    { name: "description", type: "textarea", label: { fa: "توضیحات", en: "Description" } },
    { name: "image_url", type: "image", label: { fa: "تصویر", en: "Image" }, accept: "image/*" },
    { name: "icon", type: "text", label: { fa: "آیکون", en: "Icon" } },
    {
      name: "category",
      type: "select",
      label: { fa: "دستهبندی", en: "Category" },
      defaultValue: "عمومی",
      options: [generalCategory, { value: "ساختمان", label: { fa: "ساختمان", en: "Construction" } }, { value: "مشاوره", label: { fa: "مشاوره", en: "Consulting" } }],
    },
    { name: "is_published", type: "checkbox", label: { fa: "منتشر شده", en: "Published" }, defaultValue: true },
    { name: "is_featured", type: "checkbox", label: { fa: "ویژه", en: "Featured" }, defaultValue: false },
    { name: "sort_order", type: "number", label: { fa: "ترتیب نمایش", en: "Sort order" }, defaultValue: 0 },
    languageField,
  ],
  searchable: ["title", "description", "category", "icon"],
  filters: [publishedFilter, featuredFilter],
}

export const galleryConfig: ModuleConfig = {
  name: "gallery",
  title: { fa: "گالری", en: "Gallery" },
  description: {
    fa: "مدیریت تصاویر و ویدیوهای گالری",
    en: "Manage gallery images and videos",
  },
  primaryField: "title",
  secondaryField: "description",
  imageField: "image_url",
  columns: ["album", "category"],
  fields: [
    { name: "title", type: "text", label: { fa: "عنوان", en: "Title" }, required: true },
    { name: "description", type: "textarea", label: { fa: "توضیحات", en: "Description" } },
    { name: "album", type: "text", label: { fa: "آلبوم", en: "Album" }, defaultValue: "پروژهها" },
    { name: "category", type: "text", label: { fa: "دستهبندی", en: "Category" }, defaultValue: "عمومی" },
    { name: "image_url", type: "image", label: { fa: "تصویر", en: "Image" }, accept: "image/*", required: true },
    {
      name: "media_type",
      type: "select",
      label: { fa: "نوع رسانه", en: "Media type" },
      defaultValue: "image",
      options: [
        { value: "image", label: { fa: "تصویر", en: "Image" } },
        { value: "video", label: { fa: "ویدیو", en: "Video" } },
      ],
    },
    { name: "is_published", type: "checkbox", label: { fa: "منتشر شده", en: "Published" }, defaultValue: true },
    { name: "is_featured", type: "checkbox", label: { fa: "ویژه", en: "Featured" }, defaultValue: false },
    languageField,
  ],
  searchable: ["title", "description", "album", "category"],
  filters: [publishedFilter, featuredFilter],
}

export const mediaConfig: ModuleConfig = {
  name: "media",
  title: { fa: "رسانهها", en: "Media" },
  description: {
    fa: "مدیریت فایلها، لینکها و محتوای رسانهای",
    en: "Manage media files, links and media content",
  },
  primaryField: "title",
  secondaryField: "description",
  imageField: "thumbnail_url",
  columns: ["category", "media_type"],
  fields: [
    { name: "title", type: "text", label: { fa: "عنوان", en: "Title" } },
    { name: "description", type: "textarea", label: { fa: "توضیحات", en: "Description" } },
    { name: "category", type: "text", label: { fa: "دستهبندی", en: "Category" }, defaultValue: "عمومی" },
    { name: "url", type: "url", label: { fa: "آدرس فایل", en: "File URL" }, required: true },
    { name: "thumbnail_url", type: "image", label: { fa: "تصویر کوچک", en: "Thumbnail" }, accept: "image/*" },
    {
      name: "media_type",
      type: "select",
      label: { fa: "نوع رسانه", en: "Media type" },
      defaultValue: "image",
      options: [
        { value: "image", label: { fa: "تصویر", en: "Image" } },
        { value: "video", label: { fa: "ویدیو", en: "Video" } },
        { value: "document", label: { fa: "سند", en: "Document" } },
      ],
    },
    { name: "is_published", type: "checkbox", label: { fa: "منتشر شده", en: "Published" }, defaultValue: true },
    { name: "is_featured", type: "checkbox", label: { fa: "ویژه", en: "Featured" }, defaultValue: false },
    languageField,
  ],
  searchable: ["title", "description", "category", "url"],
  filters: [publishedFilter, featuredFilter],
}

export const partnersConfig: ModuleConfig = {
  name: "partners",
  title: { fa: "شرکا", en: "Partners" },
  description: {
    fa: "مدیریت شرکا و سازمانهای همکار",
    en: "Manage partners and cooperating organizations",
  },
  primaryField: "name",
  secondaryField: "description",
  imageField: "logo_url",
  columns: ["category", "sort_order"],
  fields: [
    { name: "name", type: "text", label: { fa: "نام", en: "Name" }, required: true },
    { name: "description", type: "textarea", label: { fa: "توضیحات", en: "Description" } },
    { name: "logo_url", type: "image", label: { fa: "لوگو", en: "Logo" }, accept: "image/*" },
    { name: "website", type: "url", label: { fa: "وبسایت", en: "Website" } },
    {
      name: "category",
      type: "select",
      label: { fa: "دستهبندی", en: "Category" },
      defaultValue: "عمومی",
      options: [generalCategory, { value: "سازمان دولتی", label: { fa: "سازمان دولتی", en: "Government" } }, { value: "شرکت خصوصی", label: { fa: "شرکت خصوصی", en: "Private company" } }],
    },
    { name: "sort_order", type: "number", label: { fa: "ترتیب نمایش", en: "Sort order" }, defaultValue: 0 },
    { name: "is_published", type: "checkbox", label: { fa: "منتشر شده", en: "Published" }, defaultValue: true },
    { name: "is_featured", type: "checkbox", label: { fa: "ویژه", en: "Featured" }, defaultValue: false },
    languageField,
  ],
  searchable: ["name", "description", "website", "category"],
  filters: [publishedFilter, featuredFilter],
}

export const jobsConfig: ModuleConfig = {
  name: "jobs",
  title: { fa: "استخدام", en: "Careers" },
  description: {
    fa: "مدیریت فرصتهای شغلی و درخواستها",
    en: "Manage job openings and applications",
  },
  primaryField: "title",
  secondaryField: "department",
  columns: ["location", "category", "deadline"],
  fields: [
    { name: "title", type: "text", label: { fa: "عنوان شغل", en: "Job title" }, required: true },
    { name: "department", type: "text", label: { fa: "بخش", en: "Department" } },
    { name: "location", type: "text", label: { fa: "محل", en: "Location" }, defaultValue: "کابل" },
    {
      name: "category",
      type: "select",
      label: { fa: "دستهبندی", en: "Category" },
      defaultValue: "عمومی",
      options: [generalCategory, { value: "فنی", label: { fa: "فنی", en: "Technical" } }, { value: "اداری", label: { fa: "اداری", en: "Administrative" } }],
    },
    { name: "description", type: "textarea", label: { fa: "توضیحات شغل", en: "Job description" } },
    { name: "requirements", type: "textarea", label: { fa: "شرایط لازم", en: "Requirements" } },
    { name: "deadline", type: "date", label: { fa: "مهلت درخواست", en: "Application deadline" }, nullable: true },
    { name: "is_active", type: "checkbox", label: { fa: "فعال", en: "Active" }, defaultValue: true },
    { name: "is_published", type: "checkbox", label: { fa: "منتشر شده", en: "Published" }, defaultValue: true },
    { name: "sort_order", type: "number", label: { fa: "ترتیب نمایش", en: "Sort order" }, defaultValue: 0 },
    languageField,
  ],
  searchable: ["title", "department", "location", "category", "description"],
  filters: [activeFilter, publishedFilter],
}

export const contactsConfig: ModuleConfig = {
  name: "contacts",
  title: { fa: "پیامها", en: "Messages" },
  description: {
    fa: "مدیریت پیامهای تماس و پاسخ به آنها",
    en: "Manage contact messages and replies",
  },
  primaryField: "name",
  secondaryField: "subject",
  columns: ["email", "phone"],
  fields: [
    { name: "name", type: "text", label: { fa: "نام", en: "Name" }, required: true },
    { name: "email", type: "text", label: { fa: "ایمیل", en: "Email" }, required: true },
    { name: "phone", type: "text", label: { fa: "تلفن", en: "Phone" } },
    { name: "subject", type: "text", label: { fa: "موضوع", en: "Subject" } },
    { name: "message", type: "textarea", label: { fa: "پیام", en: "Message" }, required: true },
    { name: "reply", type: "textarea", label: { fa: "پاسخ", en: "Reply" } },
    { name: "is_read", type: "checkbox", label: { fa: "خوانده شده", en: "Read" }, defaultValue: false },
    { name: "is_archived", type: "checkbox", label: { fa: "آرشیو شده", en: "Archived" }, defaultValue: false },
    { name: "is_spam", type: "checkbox", label: { fa: "هرزنامه", en: "Spam" }, defaultValue: false },
    languageField,
  ],
  searchable: ["name", "email", "phone", "subject", "message"],
  filters: [readFilter, archivedFilter, spamFilter],
}

export const applicationsConfig: ModuleConfig = {
  name: "applications",
  title: { fa: "درخواستها", en: "Applications" },
  description: {
    fa: "مدیریت درخواستهای شغلی و مدارک ارسال شده",
    en: "Manage job applications and submitted documents",
  },
  primaryField: "name",
  secondaryField: "email",
  columns: ["phone", "status"],
  fields: [
    { name: "name", type: "text", label: { fa: "نام", en: "Name" }, required: true },
    { name: "email", type: "text", label: { fa: "ایمیل", en: "Email" }, required: true },
    { name: "phone", type: "text", label: { fa: "تلفن", en: "Phone" } },
    {
      name: "job_id",
      type: "select",
      label: { fa: "شغل", en: "Job" },
      nullable: true,
      optionsModule: { module: "jobs", value: "id", label: "title" },
    },
    { name: "cv_url", type: "file", label: { fa: "رزومه", en: "CV" }, accept: ".pdf,.doc,.docx" },
    { name: "message", type: "textarea", label: { fa: "پیام", en: "Message" } },
    {
      name: "status",
      type: "select",
      label: { fa: "وضعیت", en: "Status" },
      defaultValue: "جدید",
      options: [
        { value: "جدید", label: { fa: "جدید", en: "New" } },
        { value: "در بررسی", label: { fa: "در بررسی", en: "In review" } },
        { value: "پذیرفته شده", label: { fa: "پذیرفته شده", en: "Accepted" } },
        { value: "رد شده", label: { fa: "رد شده", en: "Rejected" } },
      ],
    },
    { name: "is_archived", type: "checkbox", label: { fa: "آرشیو شده", en: "Archived" }, defaultValue: false },
    languageField,
  ],
  searchable: ["name", "email", "phone", "status", "message"],
  filters: [archivedFilter],
}

export const settingsConfig: ModuleConfig = {
  name: "settings",
  title: { fa: "تنظیمات سایت", en: "Website settings" },
  description: {
    fa: "مدیریت کلیدها و مقادیر تنظیمات سایت",
    en: "Manage website setting keys and values",
  },
  primaryField: "key",
  secondaryField: "value",
  fields: [
    { name: "key", type: "text", label: { fa: "کلید", en: "Key" }, required: true },
    { name: "value", type: "json", label: { fa: "مقدار", en: "Value" }, defaultValue: {}, required: true },
  ],
  searchable: ["key"],
  deletable: false,
}

export const moduleConfigs: Record<string, ModuleConfig> = {
  projects: projectsConfig,
  services: servicesConfig,
  gallery: galleryConfig,
  media: mediaConfig,
  partners: partnersConfig,
  jobs: jobsConfig,
  contacts: contactsConfig,
  applications: applicationsConfig,
  settings: settingsConfig,
}
