import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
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
  Video,
  X,
} from "lucide-react";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";

import {
  getModule,
  removeModule,
  saveModule,
  updateModule,
  uploadFiles,
} from "../api";
import { sanitizeHtml } from "../../utils/sanitizeHtml";
import { getEmbedUrl } from "../../utils/videoEmbed";
import { useLanguage, type Language } from "../../hooks/useLanguage";
import { LANGUAGE_DIRECTION, LANGUAGES, LANGUAGE_LABELS } from "../../utils/language";

type PageLanguage = Language;

interface PageRecord {
  id: string;
  slug: string;
  language: PageLanguage;
  title: string;
  description: string;
  content: string;
  seo_title: string;
  seo_description: string;
  video_url: string;
  image_url: string;
  is_published: boolean;
  published_at: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

const pageSize = 8;

const emptyPage: PageRecord = {
  id: "",
  slug: "",
  language: "fa",
  title: "",
  description: "",
  content: "",
  seo_title: "",
  seo_description: "",
  video_url: "",
  image_url: "",
  is_published: false,
  published_at: null,
  sort_order: 0,
};

function errorMessage(value: unknown, fallback: string) {
  return value instanceof Error ? value.message : fallback;
}

function toIso(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function toDateTimeLocal(value: string | null | undefined) {
  const iso = toIso(value);
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function makeSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\u0600-\u06FFa-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function statusLabel(published: boolean) {
  return published ? "نشر شده" : "پیش\u200cنویس";
}

function PageEditor({
  content,
  language,
  onChange,
}: {
  content: string;
  language: PageLanguage;
  onChange: (value: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" },
      }),
      Image,
      Placeholder.configure({
        placeholder:
          language === "fa" ? "متن صفحه را در اینجا بنویسید..." : "Write page content here...",
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: content || "",
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
    editorProps: {
      attributes: {
        class: "min-h-[300px] p-4 outline-none leading-8",
        dir: language === "fa" ? "rtl" : "ltr",
      },
    },
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== (content || "")) {
      editor.commands.setContent(content || "");
    }
  }, [editor, content, language]);

  if (!editor) {
    return <div className="p-4 text-sm text-slate-500">در حال آماده\u200cسازی ویرایشگر...</div>;
  }

  const buttonClass =
    "min-w-10 rounded-lg border border-slate-200 px-3 py-2 text-sm transition hover:bg-slate-100";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 p-3">
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleBold().run()}>ضخیم</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleItalic().run()}>مایل</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleUnderline().run()}>زیرخط</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>عنوان ۲</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>عنوان ۳</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleBulletList().run()}>فهرست</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleOrderedList().run()}>فهرست شماره\u200cدار</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().setTextAlign("right").run()}>راست</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().setTextAlign("center").run()}>وسط</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().setTextAlign("left").run()}>چپ</button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            const href = window.prompt("آدرس لینک را وارد کنید:");
            if (href) editor.chain().focus().setLink({ href }).run();
          }}
        >
          لینک
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            const src = window.prompt("آدرس تصویر را وارد کنید:");
            if (src) editor.chain().focus().setImage({ src }).run();
          }}
        >
          تصویر
        </button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().undo().run()}>بازگشت</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().redo().run()}>جلو</button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

export default function PagesModule() {
  const { language } = useLanguage();
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [pageIndex, setPageIndex] = useState(1);
  const [form, setForm] = useState<PageRecord>(emptyPage);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadPages = useCallback(async () => {
    try {
      setPages(await getModule<PageRecord>("pages"));
    } catch (loadError) {
      setError(errorMessage(loadError, "دریافت صفحات از سرور موفق نشد."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getModule<PageRecord>("pages")
      .then((records) => {
        if (active) setPages(records);
      })
      .catch((loadError) => {
        if (active) setError(errorMessage(loadError, "دریافت صفحات از سرور موفق نشد."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredPages = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return pages.filter((item) => {
      const matchesSearch =
        !term ||
        [item.title, item.slug, item.description, item.seo_title]
          .some((value) => value?.toLocaleLowerCase().includes(term));
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" ? item.is_published : !item.is_published);
      const matchesLanguage =
        languageFilter === "all" || item.language === languageFilter;
      return matchesSearch && matchesStatus && matchesLanguage;
    });
  }, [pages, search, statusFilter, languageFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPages.length / pageSize));
  const currentPage = Math.min(pageIndex, totalPages);
  const visiblePages = filteredPages.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const publishedCount = pages.filter((item) => item.is_published).length;
  const draftCount = pages.length - publishedCount;
  const languageCount = new Set(pages.map((item) => item.language)).size;

  function updateField<K extends keyof PageRecord>(key: K, value: PageRecord[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function startCreate() {
    setForm({
      ...emptyPage,
      published_at: toDateTimeLocal(new Date().toISOString()),
    });
    setError("");
    setShowPreview(false);
    setShowEditor(true);
  }

  function startEdit(item: PageRecord) {
    setForm({ ...item, published_at: toDateTimeLocal(item.published_at) });
    setError("");
    setShowPreview(false);
    setShowEditor(true);
  }

  function createTranslation(item: PageRecord) {
    setForm({
      ...item,
      id: "",
      language: item.language === "fa" ? "en" : "fa",
      title: "",
      description: "",
      content: "",
      seo_title: "",
      seo_description: "",
      video_url: "",
      is_published: false,
      published_at: toDateTimeLocal(new Date().toISOString()),
    });
    setError("");
    setShowPreview(false);
    setShowEditor(true);
  }

  async function persist(publish: boolean) {
    if (!form.title.trim()) {
      setError("عنوان صفحه الزامی است.");
      return;
    }

    const slug = form.slug.trim() || makeSlug(form.title);
    if (!slug) {
      setError("لینک اختصاصی صفحه الزامی است.");
      return;
    }

    if (form.video_url.trim() && !getEmbedUrl(form.video_url)) {
      setError("آدرس ویدیو باید از YouTube یا Vimeo باشد.");
      return;
    }

    const savedAt = toIso(form.published_at);
    const payload = {
      slug,
      language: form.language,
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content,
      seo_title: form.seo_title.trim(),
      seo_description: form.seo_description.trim(),
      video_url: form.video_url.trim(),
      image_url: form.image_url.trim(),
      is_published: publish,
      published_at: publish ? savedAt || new Date().toISOString() : savedAt,
      sort_order: Number(form.sort_order) || 0,
    };

    setSaving(true);
    setError("");
    try {
      if (form.id) {
        await updateModule<PageRecord>("pages", form.id, payload);
      } else {
        await saveModule<PageRecord>("pages", payload);
      }
      setShowEditor(false);
      setShowPreview(false);
      setForm(emptyPage);
      await loadPages();
    } catch (saveError) {
      setError(errorMessage(saveError, "ذخیره صفحه در سرور موفق نشد."));
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(item: PageRecord, publish: boolean) {
    setBusyId(item.id);
    setError("");
    try {
      await updateModule<PageRecord>("pages", item.id, {
        is_published: publish,
        published_at: publish
          ? toIso(item.published_at) || new Date().toISOString()
          : item.published_at,
      });
      await loadPages();
    } catch (statusError) {
      setError(errorMessage(statusError, "تغییر وضعیت صفحه موفق نشد."));
    } finally {
      setBusyId("");
    }
  }

  async function deletePage(item: PageRecord) {
    if (!window.confirm(`صفحه «${item.title}» حذف شود؟`)) return;

    setBusyId(item.id);
    setError("");
    try {
      await removeModule("pages", item.id);
      await loadPages();
    } catch (deleteError) {
      setError(errorMessage(deleteError, "حذف صفحه موفق نشد."));
    } finally {
      setBusyId("");
    }
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError("");
    try {
      const result = await uploadFiles([file]);
      const url = result.files[0];
      if (!url) throw new Error("آپلود تصویر موفق نشد.");
      updateField("image_url", url);
    } catch (uploadError) {
      setError(errorMessage(uploadError, "آپلود تصویر موفق نشد."));
    } finally {
      setUploading(false);
    }
  }

  const embedUrl = getEmbedUrl(form.video_url);

  return (
    <div className="min-h-screen space-y-6 bg-slate-100 p-4 text-slate-800 md:p-8" dir={LANGUAGE_DIRECTION[language]}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-gold">KHORASANI CMS</span>
          <h1 className="mt-2 flex items-center gap-2 font-display text-3xl text-navy">
            <FileText className="h-7 w-7 text-gold" />
            مدیریت صفحات
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            ایجاد، ویرایش، پیش\u200cنویس و انتشار صفحات به زبان فارسی و انگلیسی
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              void loadPages();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold transition hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            تازه\u200cسازی
          </button>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229]"
          >
            <Plus size={18} />
            صفحه جدید
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="بستن پیام">
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="مجموع صفحات" value={pages.length} icon={<FileText />} />
        <StatCard title="منتشر شده" value={publishedCount} icon={<Eye />} />
        <StatCard title="پیش\u200cنویس" value={draftCount} icon={<Save />} />
        <StatCard title="زبان\u200cها" value={languageCount} icon={<Globe />} />
      </div>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:grid-cols-[1fr_180px_180px]">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPageIndex(1);
            }}
            placeholder="جستجوی عنوان، لینک یا SEO..."
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </label>
        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPageIndex(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
          aria-label="فیلتر وضعیت صفحات"
        >
          <option value="all">همه وضعیت\u200cها</option>
          <option value="published">نشر شده</option>
          <option value="draft">پیش\u200cنویس</option>
        </select>
        <select
          value={languageFilter}
          onChange={(event) => {
            setLanguageFilter(event.target.value);
            setPageIndex(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
          aria-label="فیلتر زبان صفحات"
        >
          <option value="all">همه زبان\u200cها</option>
          {LANGUAGES.map(code => <option key={code} value={code}>{LANGUAGE_LABELS[code]}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead className="bg-slate-50 text-xs font-bold text-slate-500">
              <tr>
                <th className="p-4 text-right">صفحه</th>
                <th className="p-4 text-right">لینک</th>
                <th className="p-4 text-right">زبان</th>
                <th className="p-4 text-right">وضعیت</th>
                <th className="p-4 text-right">تاریخ نشر</th>
                <th className="p-4 text-right">ترتیب</th>
                <th className="p-4 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-slate-500">
                    در حال دریافت صفحات...
                  </td>
                </tr>
              ) : visiblePages.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-slate-500">
                    صفحه\u200cای برای نمایش وجود ندارد.
                  </td>
                </tr>
              ) : (
                visiblePages.map((item) => (
                  <tr key={item.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="h-12 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="grid h-12 w-14 place-items-center rounded-lg bg-slate-100 text-slate-400">
                            <ImageIcon size={18} />
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-navy">{item.title}</div>
                          <div className="mt-1 max-w-xs truncate text-xs text-slate-400">
                            {item.description || item.seo_description || "-"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4" dir="ltr">
                      <span className="text-xs text-slate-500">/{item.slug}</span>
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">
                        {LANGUAGE_LABELS[item.language === "fa" ? "fa" : "en"]}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          item.is_published
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {statusLabel(item.is_published)}
                      </span>
                    </td>
                    <td className="p-4">
                      {item.published_at
                        ? new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", { dateStyle: "medium" }).format(
                            new Date(item.published_at),
                          )
                        : "-"}
                    </td>
                    <td className="p-4">{item.sort_order || 0}</td>
                    <td className="p-4">
                      <div className="flex justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          title="ویرایش"
                          className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => createTranslation(item)}
                          title="ایجاد ترجمه"
                          className="rounded-lg p-2 text-indigo-600 transition hover:bg-indigo-50"
                        >
                          <Globe size={17} />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void changeStatus(item, !item.is_published)}
                          title={item.is_published ? "لغو نشر" : "نشر صفحه"}
                          className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 disabled:opacity-40"
                        >
                          {item.is_published ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void deletePage(item)}
                          title="حذف"
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 text-sm text-slate-500">
          <span>
            صفحه {currentPage} از {totalPages} — {filteredPages.length} صفحه
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPageIndex((value) => Math.max(1, value - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={16} />
              قبلی
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPageIndex((value) => Math.min(totalPages, value + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold transition hover:bg-slate-50 disabled:opacity-40"
            >
              بعدی
              <ChevronLeft size={16} />
            </button>
          </div>
        </div>
      </div>

      {showEditor && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-4" role="dialog" aria-modal="true">
          <div className="mx-auto my-4 w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <div>
                <h2 className="font-display text-2xl text-navy">
                  {form.id ? "ویرایش صفحه" : "ایجاد صفحه جدید"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">وضعیت: {statusLabel(form.is_published)}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-lg p-2 transition hover:bg-slate-100"
                aria-label="بستن ویرایشگر"
              >
                <X />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm font-bold text-navy">
                  زبان صفحه
                  <select
                    value={form.language}
                    onChange={(event) => updateField("language", event.target.value as PageLanguage)}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                  >
                    {LANGUAGES.map(code => <option key={code} value={code}>{code === "fa" ? "فارسی / Persian" : LANGUAGE_LABELS[code]}</option>)}
                  </select>
                </label>
                <label className="block text-sm font-bold text-navy">
                  لینک اختصاصی (Slug)
                  <input
                    value={form.slug}
                    onChange={(event) => updateField("slug", event.target.value)}
                    dir="ltr"
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                    placeholder="about-us"
                  />
                </label>
                <label className="block text-sm font-bold text-navy md:col-span-2">
                  عنوان صفحه
                  <input
                    value={form.title}
                    onChange={(event) => updateField("title", event.target.value)}
                    dir={form.language === "fa" ? "rtl" : "ltr"}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                    placeholder={form.language === "fa" ? "عنوان صفحه..." : "Page title..."}
                  />
                </label>
                <label className="block text-sm font-bold text-navy md:col-span-2">
                  خلاصه صفحه
                  <textarea
                    value={form.description}
                    onChange={(event) => updateField("description", event.target.value)}
                    dir={form.language === "fa" ? "rtl" : "ltr"}
                    rows={3}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                    placeholder={form.language === "fa" ? "توضیح کوتاه صفحه..." : "Short page summary..."}
                  />
                </label>
              </div>

              <div>
                <span className="text-sm font-bold text-navy">محتوای صفحه</span>
                <div className="mt-2">
                  <PageEditor
                    content={form.content}
                    language={form.language}
                    onChange={(value) => updateField("content", value)}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <span className="text-sm font-bold text-navy">تصویر شاخص</span>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold transition hover:border-gold">
                    <UploadCloud size={18} className="text-gold" />
                    {uploading ? "در حال آپلود..." : "آپلود تصویر"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void uploadImage(file);
                      }}
                    />
                  </label>
                  <input
                    value={form.image_url}
                    onChange={(event) => updateField("image_url", event.target.value)}
                    dir="ltr"
                    className="min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-gold"
                    placeholder="/uploads/..."
                  />
                  {form.image_url && (
                    <img
                      src={form.image_url}
                      alt="تصویر شاخص"
                      className="h-16 w-20 rounded-lg object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block text-sm font-bold text-navy md:col-span-2">
                  <span className="flex items-center gap-2">
                    <Video size={17} className="text-gold" />
                    آدرس ویدیو (YouTube / Vimeo)
                  </span>
                  <input
                    value={form.video_url}
                    onChange={(event) => updateField("video_url", event.target.value)}
                    dir="ltr"
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </label>
                <label className="block text-sm font-bold text-navy">
                  عنوان SEO
                  <input
                    value={form.seo_title}
                    onChange={(event) => updateField("seo_title", event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                    placeholder="SEO Title"
                  />
                </label>
                <label className="block text-sm font-bold text-navy">
                  ترتیب نمایش
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(event) => updateField("sort_order", Number(event.target.value))}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                  />
                </label>
                <label className="block text-sm font-bold text-navy md:col-span-2">
                  توضیحات SEO
                  <textarea
                    value={form.seo_description}
                    onChange={(event) => updateField("seo_description", event.target.value)}
                    rows={3}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                    placeholder="SEO description..."
                  />
                </label>
                <label className="block text-sm font-bold text-navy md:col-span-2">
                  تاریخ نشر
                  <input
                    type="datetime-local"
                    value={form.published_at || ""}
                    onChange={(event) => updateField("published_at", event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm font-normal outline-none focus:border-gold"
                  />
                </label>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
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
                انصراف
              </button>
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2 text-sm font-bold transition hover:bg-slate-50"
              >
                <Eye size={18} />
                پیش\u200cنمایش
              </button>
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void persist(false)}
                className="inline-flex items-center gap-2 rounded-xl border border-gold px-5 py-2 text-sm font-bold text-navy transition hover:bg-amber-50 disabled:opacity-50"
              >
                <Save size={18} />
                ذخیره پیش\u200cنویس
              </button>
              <button
                type="button"
                disabled={saving || uploading}
                onClick={() => void persist(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-white transition hover:bg-[#ad8229] disabled:opacity-50"
              >
                <Eye size={18} />
                {saving ? "در حال ذخیره..." : "نشر صفحه"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPreview && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-navy/70 p-4" role="dialog" aria-modal="true">
          <div className="mx-auto my-4 w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="font-display text-xl text-navy">پیش\u200cنمایش صفحه</h2>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded-lg p-2 transition hover:bg-slate-100"
                aria-label="بستن پیش\u200cنمایش"
              >
                <X />
              </button>
            </div>
            <div dir={form.language === "fa" ? "rtl" : "ltr"}>
              <div
                className="flex min-h-[280px] items-end bg-cover bg-center p-8 text-white"
                style={{
                  backgroundImage: `linear-gradient(90deg,rgba(15,45,82,.9),rgba(15,45,82,.55)),url(${form.image_url || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80"})`,
                }}
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#e5c477]">
                    {form.language === "fa" ? "صفحه" : "Page"}
                  </span>
                  <h1 className="mt-4 font-display text-4xl">{form.title || "—"}</h1>
                </div>
              </div>
              <div className="p-8">
                {form.description && <p className="text-lg leading-8 text-slate-600">{form.description}</p>}
                {form.content && (
                  <div
                    className="news-content mt-6"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(form.content) }}
                  />
                )}
                {embedUrl && (
                  <div className="mt-8 aspect-video overflow-hidden rounded-xl bg-slate-900">
                    <iframe
                      className="h-full w-full"
                      src={embedUrl}
                      title="video"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-xs text-slate-500">{title}</p>
        <p className="mt-2 font-display text-2xl text-navy">{value}</p>
      </div>
      <div className="rounded-xl bg-amber-50 p-3 text-gold">{icon}</div>
    </div>
  );
}
