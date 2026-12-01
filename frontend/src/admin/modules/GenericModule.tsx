import { useCallback, useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Image as ImageIcon,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react"

import {
  getModule,
  removeModule,
  saveModule,
  updateModule,
  uploadFiles,
} from "../api"
import { useLanguage, type Language } from "../../hooks/useLanguage"
import {
  LANGUAGES,
  LANGUAGE_DIRECTION,
  LANGUAGE_ENGLISH_NAMES,
  LANGUAGE_LABELS,
} from "../../utils/language"
import type {
  BooleanFilter,
  LocalizedText,
  ModuleConfig,
  ModuleField,
  SelectOption,
} from "./moduleConfigs"

type GenericRecord = Record<string, unknown> & { id: string }
type FormValues = Record<string, unknown>
type SerializedValue = { ok: true; value: unknown } | { ok: false }

const pageSize = 8

const ui = {
  fa: {
    refresh: "تازهسازی",
    add: "رکورد جدید",
    search: "جستجو...",
    all: "همه",
    allLanguages: "همه زبانها",
    choose: "انتخاب کنید",
    yes: "بلی",
    no: "خیر",
    open: "باز کردن",
    loading: "در حال دریافت اطلاعات...",
    empty: "رکوردی برای نمایش وجود ندارد.",
    previous: "قبلی",
    next: "بعدی",
    page: "صفحه",
    of: "از",
    edit: "ویرایش",
    save: "ذخیره",
    saving: "در حال ذخیره...",
    cancel: "انصراف",
    delete: "حذف",
    confirmDelete: "تأیید حذف",
    required: "الزامی است",
    invalidJson: "JSON معتبر نیست",
    total: "مجموع رکوردها",
    filtered: "نتایج فیلتر",
    languages: "زبانها",
    upload: "آپلود",
    uploading: "در حال آپلود...",
    close: "بستن",
    image: "تصویر",
    actions: "عملیات",
    loadError: "دریافت اطلاعات از سرور موفق نشد.",
    saveError: "ذخیره رکورد در سرور موفق نشد.",
    deleteError: "حذف رکورد موفق نشد.",
    toggleError: "تغییر وضعیت رکورد موفق نشد.",
    uploadError: "آپلود فایل موفق نشد.",
  },
  en: {
    refresh: "Refresh",
    add: "New record",
    search: "Search...",
    all: "All",
    allLanguages: "All languages",
    choose: "Select",
    yes: "Yes",
    no: "No",
    open: "Open",
    loading: "Loading records...",
    empty: "No records to display.",
    previous: "Previous",
    next: "Next",
    page: "Page",
    of: "of",
    edit: "Edit",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    delete: "Delete",
    confirmDelete: "Confirm delete",
    required: "is required",
    invalidJson: "is not valid JSON",
    total: "Total records",
    filtered: "Filtered results",
    languages: "Languages",
    upload: "Upload",
    uploading: "Uploading...",
    close: "Close",
    image: "Image",
    actions: "Actions",
    loadError: "Could not load records from the server.",
    saveError: "Could not save the record on the server.",
    deleteError: "Could not delete the record.",
    toggleError: "Could not update the record status.",
    uploadError: "Could not upload the file.",
  },
}

function errorMessage(value: unknown, fallback: string) {
  return value instanceof Error ? value.message : fallback
}

function localized(value: LocalizedText, language: Language) {
  return value[language]
}

function languageName(code: unknown, language: Language) {
  const value = code === "en" ? "en" : "fa"
  return language === "fa" ? LANGUAGE_LABELS[value] : LANGUAGE_ENGLISH_NAMES[value]
}

function plainText(value: unknown): string {
  if (value === null || value === undefined || value === "") return "-"
  if (Array.isArray(value)) return value.map(item => plainText(item)).join(", ") || "-"
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

function formatDate(value: unknown, language: Language) {
  if (!value) return "-"
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", { dateStyle: "medium" }).format(date)
}

function toDateInput(value: unknown) {
  if (!value) return ""
  return String(value).slice(0, 10)
}

function toDateTimeInput(value: unknown) {
  if (!value) return ""
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return ""
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function fromDateTimeInput(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function slugFromTitle(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function jsonToText(value: unknown) {
  if (typeof value === "string") {
    try {
      return JSON.stringify(JSON.parse(value), null, 2)
    } catch {
      return value
    }
  }
  if (value === null || value === undefined) return ""
  return JSON.stringify(value, null, 2)
}

function parseJson(value: unknown): SerializedValue {
  if (value === null || value === undefined || String(value).trim() === "") {
    return { ok: true, value: undefined }
  }
  try {
    return { ok: true, value: JSON.parse(String(value)) }
  } catch {
    return { ok: false }
  }
}

function initialValue(field: ModuleField, value: unknown): unknown {
  const fallback = value === undefined || value === null ? field.defaultValue : value
  if (field.language) return fallback === "en" ? "en" : "fa"
  if (field.type === "checkbox") return Boolean(fallback)
  if (field.type === "number") {
    const number = Number(fallback ?? 0)
    return Number.isFinite(number) ? number : 0
  }
  if (field.type === "date") return toDateInput(fallback)
  if (field.type === "datetime-local") return toDateTimeInput(fallback)
  if (field.type === "json") return jsonToText(fallback)
  if (field.type === "select") return String(fallback ?? field.options?.[0]?.value ?? "")
  return String(fallback ?? "")
}

function emptyValue(value: unknown) {
  return value === undefined || value === null || (typeof value === "string" && !value.trim())
}

function serializeField(field: ModuleField, value: unknown): SerializedValue {
  if (field.type === "checkbox") return { ok: true, value: Boolean(value) }
  if (field.type === "number") {
    const number = Number(value)
    return { ok: true, value: Number.isFinite(number) ? number : Number(field.defaultValue ?? 0) }
  }
  if (field.type === "date") {
    const text = String(value ?? "")
    return { ok: true, value: text ? text.slice(0, 10) : null }
  }
  if (field.type === "datetime-local") {
    const text = String(value ?? "")
    return { ok: true, value: text ? fromDateTimeInput(text) : null }
  }
  if (field.type === "json") {
    const parsed = parseJson(value)
    if (!parsed.ok) return { ok: false }
    return { ok: true, value: parsed.value === undefined ? field.defaultValue ?? [] : parsed.value }
  }
  if (field.nullable && emptyValue(value)) return { ok: true, value: null }
  return { ok: true, value: String(value ?? "").trim() }
}

function fieldDirection(field: ModuleField | undefined, language: Language) {
  if (!field) return LANGUAGE_DIRECTION[language]
  if (field.language) return "ltr"
  if (["number", "date", "datetime-local", "url", "image", "file", "json"].includes(field.type)) return "ltr"
  if (["slug", "email", "phone", "website", "key", "job_id"].includes(field.name)) return "ltr"
  return LANGUAGE_DIRECTION[language]
}

function deleteMessage(value: string, language: Language) {
  return language === "fa" ? `آیا رکورد «${value}» حذف شود؟` : `Delete “${value}”?`
}

interface GenericModuleProps {
  config: ModuleConfig
}

export function GenericModule({ config }: GenericModuleProps) {
  const { language } = useLanguage()
  const t = ui[language]
  const [records, setRecords] = useState<GenericRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadField, setUploadField] = useState("")
  const [showEditor, setShowEditor] = useState(false)
  const [editingId, setEditingId] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<GenericRecord | null>(null)
  const [search, setSearch] = useState("")
  const [booleanFilters, setBooleanFilters] = useState<Record<string, string>>({})
  const [languageFilter, setLanguageFilter] = useState("all")
  const [pageIndex, setPageIndex] = useState(1)
  const [form, setForm] = useState<FormValues>({})
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState("")
  const [dynamicOptions, setDynamicOptions] = useState<Record<string, SelectOption[]>>({})

  const languageField = useMemo(
    () => config.fields.find(field => field.language)?.name,
    [config],
  )

  const dynamicFields = useMemo(
    () => config.fields.filter(field => field.type === "select" && field.optionsModule),
    [config],
  )

  const loadRecords = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      setRecords(await getModule<GenericRecord>(config.name))
    } catch (loadError) {
      setError(errorMessage(loadError, t.loadError))
    } finally {
      setLoading(false)
    }
  }, [config.name, t.loadError])

  useEffect(() => {
    let active = true
    getModule<GenericRecord>(config.name)
      .then(rows => {
        if (active) setRecords(rows)
      })
      .catch(loadError => {
        if (active) setError(errorMessage(loadError, t.loadError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [config.name, t.loadError])

  useEffect(() => {
    let active = true
    if (!dynamicFields.length) return () => { active = false }

    void Promise.all(dynamicFields.map(async field => {
      const source = field.optionsModule!
      const rows = await getModule<GenericRecord>(source.module)
      const options = rows.map(row => ({
        value: String(row[source.value] ?? ""),
        label: { fa: String(row[source.label] ?? ""), en: String(row[source.label] ?? "") },
      })).filter(option => option.value)
      return [field.name, options] as const
    })).then(entries => {
      if (active) setDynamicOptions(Object.fromEntries(entries))
    }).catch(loadError => {
      if (active) setError(errorMessage(loadError, t.loadError))
    })

    return () => {
      active = false
    }
  }, [dynamicFields, t.loadError])

  const selectOptions = useMemo(() => {
    const result: Record<string, SelectOption[]> = {}
    config.fields.forEach(field => {
      if (field.type === "select") {
        result[field.name] = field.options ?? dynamicOptions[field.name] ?? []
      }
    })
    return result
  }, [config, dynamicOptions])

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return records.filter(record => {
      const matchesSearch =
        !term ||
        config.searchable.some(name => plainText(record[name]).toLocaleLowerCase().includes(term))
      const matchesLanguage =
        !languageField ||
        languageFilter === "all" ||
        String(record[languageField] ?? "fa") === languageFilter
      const matchesFilters = (config.filters ?? []).every(filter => {
        const selected = booleanFilters[filter.name] ?? "all"
        return selected === "all" || Boolean(record[filter.name]) === (selected === "true")
      })
      return matchesSearch && matchesLanguage && matchesFilters
    })
  }, [records, search, booleanFilters, languageFilter, languageField, config])

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const currentPage = Math.min(pageIndex, totalPages)
  const visibleRecords = filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const languageCount = new Set(
    languageField ? records.map(record => String(record[languageField] ?? "fa")) : [],
  ).size

  function fieldBy(name: string) {
    return config.fields.find(field => field.name === name)
  }

  function columnTitle(name: string) {
    const field = fieldBy(name)
    return field ? localized(field.label, language) : name
  }

  function primaryText(record: GenericRecord) {
    const value = plainText(record[config.primaryField])
    return value === "-" ? config.name : value
  }

  function updateField(name: string, value: unknown) {
    setForm(previous => ({ ...previous, [name]: value }))
  }

  function startCreate() {
    const next: FormValues = {}
    config.fields.forEach(field => {
      next[field.name] = initialValue(field, undefined)
    })
    setForm(next)
    setEditingId("")
    setError("")
    setShowEditor(true)
  }

  function startEdit(record: GenericRecord) {
    const next: FormValues = {}
    config.fields.forEach(field => {
      next[field.name] = initialValue(field, record[field.name])
    })
    setForm(next)
    setEditingId(String(record.id))
    setError("")
    setShowEditor(true)
  }

  async function persist() {
    const payload: Record<string, unknown> = {}
    for (const field of config.fields) {
      const value = form[field.name]
      if (field.required && emptyValue(value)) {
        setError(`${localized(field.label, language)}: ${t.required}`)
        return
      }
      const serialized = serializeField(field, value)
      if (!serialized.ok) {
        setError(`${localized(field.label, language)}: ${t.invalidJson}`)
        return
      }
      payload[field.name] = serialized.value
    }

    if ("slug" in payload && emptyValue(payload.slug)) {
      payload.slug = slugFromTitle(payload.title) || `${config.name}-${Date.now()}`
    }

    setSaving(true)
    setError("")
    try {
      if (editingId) {
        await updateModule<GenericRecord>(config.name, editingId, payload)
      } else {
        await saveModule<GenericRecord>(config.name, payload)
      }
      setShowEditor(false)
      setEditingId("")
      setForm({})
      await loadRecords()
    } catch (saveError) {
      setError(errorMessage(saveError, t.saveError))
    } finally {
      setSaving(false)
    }
  }

  async function uploadForField(field: ModuleField, files: FileList | null) {
    const selected = Array.from(files ?? [])
    if (!selected.length) return
    setUploadField(field.name)
    setError("")
    try {
      const result = await uploadFiles(field.multiple ? selected : selected.slice(0, 1))
      const urls = result.files
      if (!urls.length) throw new Error(t.uploadError)
      if (field.type === "json") {
        const parsed = parseJson(form[field.name])
        const existing = parsed.ok && Array.isArray(parsed.value) ? parsed.value : []
        updateField(field.name, JSON.stringify([...existing, ...urls], null, 2))
      } else {
        updateField(field.name, urls[0])
      }
    } catch (uploadError) {
      setError(errorMessage(uploadError, t.uploadError))
    } finally {
      setUploadField("")
    }
  }

  async function toggleField(record: GenericRecord, filter: BooleanFilter) {
    const id = String(record.id)
    setBusyId(id)
    setError("")
    try {
      await updateModule<GenericRecord>(config.name, id, { [filter.name]: !record[filter.name] })
      await loadRecords()
    } catch (toggleError) {
      setError(errorMessage(toggleError, t.toggleError))
    } finally {
      setBusyId("")
    }
  }

  async function removeRecord() {
    if (!deleteTarget) return
    const id = String(deleteTarget.id)
    setBusyId(id)
    setError("")
    try {
      await removeModule(config.name, id)
      setDeleteTarget(null)
      await loadRecords()
    } catch (deleteError) {
      setError(errorMessage(deleteError, t.deleteError))
    } finally {
      setBusyId("")
    }
  }

  function renderField(field: ModuleField) {
    const value = form[field.name]
    const text = localized(field.label, language)
    const wide = ["textarea", "json", "image", "file"].includes(field.type)
    const disabled = Boolean(editingId) && config.name === "settings" && field.name === "key"
    const controlClass = `mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-normal text-slate-800 outline-none transition focus:border-gold disabled:bg-slate-100`
    const placeholder = field.placeholder ? localized(field.placeholder, language) : undefined

    if (field.type === "checkbox") {
      return (
        <div key={field.name} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <span className="text-sm font-bold text-navy">{text}</span>
          <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-lg bg-white p-3">
            <input
              type="checkbox"
              checked={Boolean(value)}
              aria-label={text}
              onChange={event => updateField(field.name, event.target.checked)}
              className="h-4 w-4 accent-[#b8862b]"
            />
            <span className="text-sm font-normal text-slate-600">{value ? t.yes : t.no}</span>
          </label>
        </div>
      )
    }

    if (field.type === "select") {
      const current = String(value ?? "")
      const options = selectOptions[field.name] ?? []
      const hasCurrent = options.some(option => option.value === current)
      return (
        <div key={field.name} className={wide ? "md:col-span-2" : ""}>
          <span className="text-sm font-bold text-navy">
            {text}
            {field.required && <span className="text-red-500"> *</span>}
          </span>
          <select
            value={current}
            disabled={disabled}
            aria-label={text}
            onChange={event => updateField(field.name, event.target.value)}
            className={controlClass}
          >
            <option value="">{t.choose}</option>
            {options.map(option => (
              <option key={option.value} value={option.value}>{localized(option.label, language)}</option>
            ))}
            {current && !hasCurrent && <option value={current}>{current}</option>}
          </select>
        </div>
      )
    }

    if (field.type === "image" || field.type === "file" || field.type === "json") {
      const textValue = field.type === "json" ? jsonToText(value) : String(value ?? "")
      return (
        <div key={field.name} className="md:col-span-2">
          <span className="text-sm font-bold text-navy">
            {text}
            {field.required && <span className="text-red-500"> *</span>}
          </span>
          {field.type === "json" ? (
            <textarea
              value={textValue}
              rows={6}
              dir="ltr"
              aria-label={text}
              placeholder={placeholder}
              onChange={event => updateField(field.name, event.target.value)}
              className={`${controlClass} font-mono text-xs`}
            />
          ) : (
            <input
              value={textValue}
              type="text"
              dir="ltr"
              aria-label={text}
              placeholder={placeholder ?? "/uploads/..."}
              onChange={event => updateField(field.name, event.target.value)}
              className={controlClass}
            />
          )}
          {field.type === "image" && textValue && (
            <img src={textValue} alt={text} className="mt-3 h-20 w-24 rounded-lg object-cover" />
          )}
          {field.type === "file" && textValue && (
            <a
              href={textValue}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-sm font-bold text-blue-600 hover:underline"
            >
              {t.open}
            </a>
          )}
          {field.accept && (
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold transition hover:border-gold">
              <UploadCloud size={18} className="text-gold" />
              {uploadField === field.name ? t.uploading : t.upload}
              <input
                type="file"
                accept={field.accept}
                multiple={field.multiple}
                className="hidden"
                onChange={event => {
                  const files = event.target.files
                  event.target.value = ""
                  void uploadForField(field, files)
                }}
              />
            </label>
          )}
        </div>
      )
    }

    const inputType =
      field.type === "number" ? "number" :
      field.type === "date" ? "date" :
      field.type === "datetime-local" ? "datetime-local" :
      field.type === "url" ? "url" : "text"

    return (
      <div key={field.name} className={wide ? "md:col-span-2" : ""}>
        <span className="text-sm font-bold text-navy">
          {text}
          {field.required && <span className="text-red-500"> *</span>}
        </span>
        {field.type === "textarea" ? (
          <textarea
            value={String(value ?? "")}
            rows={4}
            dir={fieldDirection(field, language)}
            aria-label={text}
            placeholder={placeholder}
            disabled={disabled}
            onChange={event => updateField(field.name, event.target.value)}
            className={controlClass}
          />
        ) : (
          <input
            type={inputType}
            value={field.type === "number" ? String(value ?? 0) : String(value ?? "")}
            dir={fieldDirection(field, language)}
            aria-label={text}
            placeholder={placeholder}
            disabled={disabled}
            min={field.min}
            max={field.max}
            step={field.step}
            onChange={event => updateField(field.name, field.type === "number" ? Number(event.target.value) : event.target.value)}
            className={controlClass}
          />
        )}
      </div>
    )
  }

  const columnCount =
    1 +
    (config.columns?.length ?? 0) +
    (languageField ? 1 : 0) +
    (config.filters?.length ?? 0) +
    1

  return (
    <div className="min-h-screen space-y-6 bg-slate-100 p-4 text-slate-800 md:p-8" dir={LANGUAGE_DIRECTION[language]}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-gold">KHORASANI CMS</span>
          <h1 className="mt-2 flex items-center gap-2 font-display text-3xl text-navy">
            <FileText className="h-7 w-7 text-gold" />
            {localized(config.title, language)}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{localized(config.description, language)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadRecords()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold transition hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            {t.refresh}
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229]"
          >
            <Plus size={18} />
            {t.add}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label={t.close}>
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard title={t.total} value={records.length} icon={<FileText />} />
        <StatCard title={t.filtered} value={filteredRecords.length} icon={<Search />} />
        <StatCard title={t.languages} value={languageCount} icon={<Globe />} />
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:grid-cols-[1fr_repeat(auto-fit,minmax(150px,180px))]">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            aria-label={t.search}
            onChange={event => {
              setSearch(event.target.value)
              setPageIndex(1)
            }}
            placeholder={t.search}
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </label>
        {languageField && (
          <select
            value={languageFilter}
            aria-label={t.allLanguages}
            onChange={event => {
              setLanguageFilter(event.target.value)
              setPageIndex(1)
            }}
            className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
          >
            <option value="all">{t.allLanguages}</option>
            {LANGUAGES.map(code => (
              <option key={code} value={code}>{languageName(code, language)}</option>
            ))}
          </select>
        )}
        {(config.filters ?? []).map(filter => {
          const selected = booleanFilters[filter.name] ?? "all"
          return (
            <select
              key={filter.name}
              value={selected}
              aria-label={localized(filter.label, language)}
              onChange={event => {
                setBooleanFilters(previous => ({ ...previous, [filter.name]: event.target.value }))
                setPageIndex(1)
              }}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
            >
              <option value="all">{`${localized(filter.label, language)}: ${t.all}`}</option>
              <option value="true">{localized(filter.activeLabel, language)}</option>
              <option value="false">{localized(filter.inactiveLabel, language)}</option>
            </select>
          )
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-500">
              <tr>
                <th className="p-4 text-start">{columnTitle(config.primaryField)}</th>
                {(config.columns ?? []).map(name => (
                  <th key={name} className="p-4 text-start">{columnTitle(name)}</th>
                ))}
                {languageField && <th className="p-4 text-start">{t.languages}</th>}
                {(config.filters ?? []).map(filter => (
                  <th key={filter.name} className="p-4 text-center">{localized(filter.label, language)}</th>
                ))}
                <th className="p-4 text-center">{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columnCount} className="p-10 text-center text-slate-500">{t.loading}</td>
                </tr>
              ) : visibleRecords.length === 0 ? (
                <tr>
                  <td colSpan={columnCount} className="p-10 text-center text-slate-500">{t.empty}</td>
                </tr>
              ) : (
                visibleRecords.map(record => {
                  const id = String(record.id)
                  const imageUrl = config.imageField ? String(record[config.imageField] ?? "") : ""
                  const secondary = config.secondaryField
                    ? plainText(record[config.secondaryField])
                    : ""
                  return (
                    <tr key={id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {config.imageField ? (
                            imageUrl ? (
                              <img src={imageUrl} alt={t.image} className="h-12 w-14 rounded-lg object-cover" />
                            ) : (
                              <div className="grid h-12 w-14 place-items-center rounded-lg bg-slate-100 text-slate-400">
                                <ImageIcon size={18} />
                              </div>
                            )
                          ) : null}
                          <div className="min-w-0">
                            <div className="font-bold text-navy" dir={fieldDirection(fieldBy(config.primaryField), language)}>
                              {primaryText(record)}
                            </div>
                            {secondary && secondary !== "-" && (
                              <div className="mt-1 max-w-xs truncate text-xs text-slate-400" dir={fieldDirection(fieldBy(config.secondaryField ?? ""), language)}>
                                {secondary}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      {(config.columns ?? []).map(name => (
                        <td key={name} className="p-4" dir={fieldDirection(fieldBy(name), language)}>
                          {fieldBy(name)?.type === "date" || fieldBy(name)?.type === "datetime-local"
                            ? formatDate(record[name], language)
                            : plainText(record[name])}
                        </td>
                      ))}
                      {languageField && (
                        <td className="p-4">
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                            {languageName(record[languageField], language)}
                          </span>
                        </td>
                      )}
                      {(config.filters ?? []).map(filter => {
                        const active = Boolean(record[filter.name])
                        const title = `${localized(filter.label, language)}: ${active ? localized(filter.activeLabel, language) : localized(filter.inactiveLabel, language)}`
                        return (
                          <td key={filter.name} className="p-4 text-center">
                            <button
                              type="button"
                              title={title}
                              aria-label={title}
                              aria-pressed={active}
                              disabled={busyId === id}
                              onClick={() => void toggleField(record, filter)}
                              className={`rounded-lg p-2 transition disabled:opacity-40 ${active ? "text-emerald-600 hover:bg-emerald-50" : "text-slate-400 hover:bg-slate-100"}`}
                            >
                              {active ? <Check size={17} /> : <X size={17} />}
                            </button>
                          </td>
                        )
                      })}
                      <td className="p-4">
                        <div className="flex justify-center gap-1">
                          <button
                            type="button"
                            title={t.edit}
                            aria-label={t.edit}
                            onClick={() => startEdit(record)}
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>
                          {config.deletable !== false && (
                            <button
                              type="button"
                              title={t.delete}
                              aria-label={t.delete}
                              disabled={busyId === id}
                              onClick={() => setDeleteTarget(record)}
                              className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 text-sm text-slate-500">
          <span>{`${t.page} ${currentPage} ${t.of} ${totalPages} — ${filteredRecords.length} ${t.total}`}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPageIndex(Math.max(1, currentPage - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold transition hover:bg-slate-50 disabled:opacity-40"
            >
              {LANGUAGE_DIRECTION[language] === "rtl" ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              {t.previous}
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPageIndex(value => Math.min(totalPages, value + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold transition hover:bg-slate-50 disabled:opacity-40"
            >
              {t.next}
              {LANGUAGE_DIRECTION[language] === "rtl" ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </button>
          </div>
        </div>
      </div>

      {showEditor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-4" role="dialog" aria-modal="true">
          <div className="mx-auto my-4 w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h2 className="font-display text-2xl text-navy">
                  {editingId ? `${t.edit}: ${localized(config.title, language)}` : `${t.add}: ${localized(config.title, language)}`}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{localized(config.description, language)}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                aria-label={t.close}
                className="rounded-lg p-2 transition hover:bg-slate-100"
              >
                <X />
              </button>
            </div>

            <div className="grid gap-4 p-6 md:grid-cols-2">
              {config.fields.map(field => renderField(field))}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 md:col-span-2">
                  {error}
                </div>
              )}
            </div>

            <div className="sticky bottom-0 flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-xl border border-slate-200 px-5 py-2 text-sm font-bold transition hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                disabled={saving || Boolean(uploadField)}
                onClick={() => void persist()}
                className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? t.saving : t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/70 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="font-display text-xl text-navy">{t.confirmDelete}</h2>
            <p className="mt-3 text-sm text-slate-600">{deleteMessage(primaryText(deleteTarget), language)}</p>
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
                disabled={busyId === String(deleteTarget.id)}
                onClick={() => void removeRecord()}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 size={17} />
                {t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ title, value, icon }: { title: string; value: number; icon: ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-xs text-slate-500">{title}</p>
        <p className="mt-2 font-display text-2xl text-navy">{value}</p>
      </div>
      <div className="rounded-xl bg-amber-50 p-3 text-gold">{icon}</div>
    </div>
  )
}

export default GenericModule
